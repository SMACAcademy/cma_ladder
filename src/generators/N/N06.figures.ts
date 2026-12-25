/**
 * N06 figure templates: the size of the model, what the reductions prove, fees for tasks that go outside, profits with
 * a barred pair, several best plans, a new machine, round trips by branches, and crews that fly out and back.
 */
import { table } from '@/content/rich';
import { allRounds, best, hungarian, roundsOf, totalOf, type Plan } from '@/engine/operations/assignment';
import { bar, byBranches, legsOf, smallest, waitFor, type Leg } from '@/engine/operations/roundTrips';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import {
  NAMES, adding, again, at, clock, colDream, draw, drawFlights, drop, flightTables, gainOf, grid, hasty, inTurn, labels, nearestRound, pairs, pickLine, pickTeam, readFlights, readGrid, readTowns, richest,
  rowDream, squared, top, townLegs, townRound, townTable, turned, twoMarks, unclock, upper, waits, without, word, worth,
} from './N06.shared';

type E<V> = ReturnType<typeof err<V>>;
const uniqueBy = <V>(es: E<V>[], not: V) => es.filter((e, i) => e.value !== not && es.findIndex((x) => x.value === e.value) === i);
const listed = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

// ---------------------------------------------------------------- c1: the model

const sizeText = (d: number, l: number) => `${d} decisions, ${l} limits`;
const size = computedTextTemplate({
  id: 'N06.decisions-and-limits',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const s = pickTeam(rng);
    const n = rng.int(3, 7);
    const m = n + rng.int(0, 3);
    const right = sizeText(m * n, m + n);
    return {
      text: `${s.firm} has ${m} ${s.whos} for ${n} ${s.whats}. Each ${s.what} needs one ${s.who}, and no ${s.who} can take more than one. The problem is written as a linear programme, without any dummy. A decision is 1 if the pair is chosen and 0 if not.\n\nHow many decisions and how many limits does the programme have, apart from the rule that each decision is 0 or 1?`,
      hints: ['There is one decision for each pair.', 'Each person and each task has a limit of its own.'],
      working: [
        { title: 'Decisions', text: `one for each pair: ${m} × ${n} = ${m * n}` },
        { title: 'Limits', text: `one for each ${s.who} and one for each ${s.what}: ${m} + ${n} = ${m + n}` },
      ],
      explanation: `${right}. This grows fast, so nobody solves an assignment by the simplex method by hand.`,
      correct: right,
      errors: uniqueBy([
        err(sizeText(m + n, m * n), 'Exchanged the two.', `Each pair is a decision. There are ${m * n} pairs.`, true),
        err(sizeText(m * n, m + n - 1), 'Counted the used routes of a transportation plan.', 'This number belongs to the test with u and v. The programme has a limit for each line.'),
        err(sizeText(m * n, m * n), 'Gave each pair a limit.', 'The limits belong to people and tasks, not to pairs.'),
        err(sizeText(m, n), 'Counted people and tasks only.', 'A decision has to say who gets what.'),
      ], right),
    };
  },
  check(q) {
    const [m, n] = [grab(q, /has (\d+) \S+ for/), grab(q, /for (\d+) \S+\. Each/)];
    return sizeText(m * n, m + n);
  },
});
const nilText = (n: number) => `${n} nil loads`;
const nilLoads = computedTextTemplate({
  id: 'N06.nil-loads-in-the-other-test',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const s = pickTeam(rng);
    const [a, extra] = [rng.int(4, 9), rng.pick([0, 0, 1, 2])];
    const n = a + extra;
    return {
      text: `${s.firm} has ${n} ${s.whos} for ${a} ${s.whats}. ${extra > 0 ? `The table gets ${extra === 1 ? 'a dummy column' : `${word(extra)} dummy columns`}, so that it is square. ` : ''}A trainee treats the table as a transportation problem: each ${s.who} is a source with a supply of 1, and each column is a place with a demand of 1. The plan is to be tested with row and column figures.\n\nHow many nil loads does the trainee have to add to any full plan?`,
      hints: ['How many cells does a full plan use, and how many does the test need?'],
      working: [
        { title: 'Needed', text: `${n} + ${n} − 1 = ${2 * n - 1}` },
        { title: 'Used by a full plan', text: `one in each row: ${n}` },
        { title: 'Nil loads', text: `${2 * n - 1} − ${n} = ${n - 1}` },
      ],
      explanation: `${nilText(n - 1)}. Each assignment plan is degenerate as a transportation plan. That is why it has a method of its own.`,
      correct: nilText(n - 1),
      errors: [
        err(nilText(2 * n - 1), 'Gave the number of cells that the test needs.', `The plan already uses ${n} of them.`, true),
        err(nilText(n), 'Forgot the −1.', `The test needs ${n} + ${n} − 1 cells, not ${2 * n}.`),
        err(nilText(2 * n), 'Added the rows and the columns.', `The test needs one cell less, and the plan already uses ${n}.`), err(nilText(n - 2), 'Took off 1 twice.', 'It is taken off once, for the figure that is chosen freely.'),
      ],
    };
  },
  check: (q) => nilText(grab(q, /has (\d+) \S+ for/) - 1),
});

// ---------------------------------------------------------------- c2: what the reductions prove

const generalRise = figureTemplate({
  id: 'N06.total-after-a-change-of-whole-lines',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const s = pickTeam(rng);
    const n = rng.int(4, 6);
    const z = rng.int(30, 80);
    const [up, down] = [rng.int(3, 9), rng.int(1, 6)];
    if (up === down) return null;
    const [r, c] = [rng.int(0, 3), rng.int(1, n)];
    return {
      text: `${s.firm} has found the best plan for ${word(n)} ${s.whos} and ${word(n)} ${s.whats}. It takes ${z} hours. Each ${s.who} gets one ${s.what}.\n\nNow two things change. ${upper(s.who)} ${at(NAMES, r)} needs ${up} hours more for each ${s.what} than before. ${upper(s.what)} ${c} takes everybody ${down} hour${down > 1 ? 's' : ''} less. How many hours does the best plan take now?`,
      hints: ['In how many pairs of a plan does this row appear? And this column?'],
      working: [
        { title: `Row ${at(NAMES, r)}`, text: `used once in every plan: +${up}` },
        { title: `Column ${c}`, text: `used once in every plan: −${down}` },
        { title: 'New total', text: `${z} + ${up} − ${down} = ${z + up - down}` },
      ],
      explanation: `${z + up - down} hours. All plans change by the same amount, so the best plan stays the best. The row and column operations rest on this fact.`,
      answer: z + up - down,
      errors: [
        err(z + n * up - n * down, 'Changed the total by all figures of the line.', 'A plan uses one figure of the row and one of the column.', true),
        ...rng.shuffle([
          err(z, 'Thought that a change of a whole line does not count.', 'It does not change the choice, but it changes the total.'),
          err(z + up, 'Left out the change of the column.', 'Every plan uses each column once.'),
          err(z - down, 'Left out the change of the row.', 'Every plan uses each row once.'),
          err(z + up + down, 'Added both changes.', `The ${s.what} takes less time now.`),
        ]),
      ],
    };
  },
  check: (q) => grab(q, /It takes (\d+) hours/) + grab(q, /needs (\d+) hours more/) - grab(q, /everybody (\d+) hours? less/),
});
const reductions = figureTemplate({
  id: 'N06.total-from-the-reductions',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build: again(400, (rng) => {
    const s = pickTeam(rng);
    const n = rng.int(4, 5);
    const t = draw(rng, n, n, 5, 30);
    const h = hungarian(t);
    if (h.covered.length !== 2 || sum(h.cols.off) === 0) return null;
    const lines = at(h.covered, 0).lines;
    const k = lines.rows.length + lines.cols.length;
    const uncovered = at(h.covered, 0).table.flatMap((r, i) => r.filter((_, j) => !lines.rows.includes(i) && !lines.cols.includes(j)));
    const by = Math.min(...uncovered.filter((x): x is number => x !== null));
    const [a, b] = [sum(h.rows.off), sum(h.cols.off)];
    const z = a + b + by * (n - k);
    return {
      text: `${s.firm} uses the Hungarian method for ${word(n)} ${s.whos} and ${word(n)} ${s.whats}. The figures are hours.\n- Taken off the rows: ${h.rows.off.join(', ')}\n- Taken off the columns: ${h.cols.off.join(', ')}\n- Then ${word(k)} lines cover all zeros. The lowest figure without a line is ${by}.\n- After one improvement, ${word(n)} lines are needed.\n\nHow many hours does the best plan take?`,
      hints: ['In the last table, the best plan stands on zeros only. So its hours were taken off on the way.', `An improvement takes off ${by} once for each line that was missing.`],
      working: [
        { title: 'Rows', text: `${h.rows.off.join(' + ')} = ${a}` },
        { title: 'Columns', text: `${h.cols.off.join(' + ')} = ${b}` },
        { title: 'Improvement', text: `${n} − ${k} = ${n - k} line${n - k > 1 ? 's' : ''} missing: ${n - k} × ${by} = ${by * (n - k)}` },
        { title: 'Best plan', text: `${a} + ${b} + ${by * (n - k)} = ${z}` },
      ],
      explanation: `${z} hours. This much was taken off every plan. The best plan has nothing left but zeros, so no plan can take fewer hours.`,
      answer: z,
      errors: [
        err(a + b, 'Left out the improvement.', `It takes ${by * (n - k)} more hours off every plan.`, true),
        ...rng.shuffle([
          err(a + b + by * n, 'Took the improvement off each row.', 'In lines that are covered, nothing is taken off in total.'),
          err(a + b + by * k, 'Multiplied by the lines that were drawn.', 'The lines that are missing count.'),
          err(a, 'Added the row figures only.', 'The column operation takes hours off as well.'),
          err(a + b - by * (n - k), 'Took the improvement the wrong way.', 'The hours taken off add up.'),
        ]),
      ],
    };
  }),
  check(q) {
    const part = (re: RegExp) => (re.exec(q.prompt.text)?.[1] ?? '').split(', ').map(Number);
    const rows = part(/off the rows: ([\d, ]+)/);
    const k = ['nil', 'one', 'two', 'three', 'four', 'five'].indexOf(/Then (\S+) lines cover/.exec(q.prompt.text)?.[1] ?? '');
    return sum(rows) + sum(part(/off the columns: ([\d, ]+)/)) + (rows.length - k) * grab(q, /without a line is (\d+)/);
  },
});

// ---------------------------------------------------------------- c3: unequal numbers and tasks that go outside

const dummies = figureTemplate({
  id: 'N06.cells-that-are-added',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const s = pickTeam(rng);
    const big = rng.int(5, 9);
    const gap = rng.int(1, 3);
    const more = rng.bool();
    const [m, n] = more ? [big, big - gap] : [big - gap, big];
    const a = gap * big;
    return {
      text: `${s.firm} has ${m} ${s.whos} for ${n} ${s.whats}. Each ${s.who} can take one ${s.what}, and each ${s.what} needs one ${s.who}. The table is made square for the Hungarian method.\n\nHow many cells are added to the table?`,
      hints: ['How many lines are missing, and how long is each of them?'],
      working: [
        { title: 'Lines that are missing', text: `${big} − ${big - gap} = ${gap} dummy ${more ? 'column' : 'row'}${gap > 1 ? 's' : ''}` },
        { title: 'Cells', text: `${gap} × ${big} = ${a}` },
      ],
      explanation: `${a}. ${more ? `A ${s.who} in a dummy column stays free.` : `A ${s.what} in a dummy row stays undone or goes outside.`} The cells hold what this costs, and nil only if it costs nothing.`,
      answer: a,
      errors: [
        err(gap * (big - gap), 'Gave the dummy lines the length of the shorter side.', `Each dummy line has ${big} cells.`, true),
        ...rng.shuffle([err(gap, 'Counted the lines and not their cells.', `Each line has ${big} cells.`), err(big * big, 'Counted all cells of the new table.', `${m * n} of them were there before.`), err(m * n, 'Counted the cells of the old table.', 'Only the new cells are asked for.')]),
      ],
    };
  },
  check(q) { const [m, n] = [grab(q, /has (\d+) \S+ for/), grab(q, /for (\d+) \S+\. Each/)]; return Math.abs(m - n) * Math.max(m, n); },
});

interface Fees { t: number[][]; fee: number[]; total: number; plan: Plan; out: number; cheap: number; naive: number; left: number; blind: number }
/** Four people, five tasks; the fifth goes to an outside firm at a fee. The lowest fee is the wrong choice, unless `lowest` asks for the right one. */
function drawFees(rng: Rng, lowest = false): Fees | null {
  const t = draw(rng, 4, 5, 200, 600, 10);
  const fee = draw(rng, 1, 5, 400, 800, 10)[0] as number[];
  const b = best(squared(t, fee));
  if (b.plans.length !== 1) return null;
  const plan = at(b.plans, 0);
  const out = at(plan, 4);
  const cheap = fee.indexOf(Math.min(...fee));
  const zero = best(squared(t));
  if ((cheap === out) !== lowest || zero.plans.length !== 1 || fee.filter((x) => x === at(fee, cheap)).length > 1) return null;
  const left = at(at(zero.plans, 0), 4);
  if (left === out) return null;
  return { t, fee, total: b.total, plan, out, cheap, naive: best(squared(t.map((r) => r.map((x, j) => (j === cheap ? 9_999 : x))))).total + at(fee, cheap), left, blind: zero.total + at(fee, left) };
}
const feeText = (s: ReturnType<typeof pickTeam>) => `${s.firm} has four ${s.whos}, A to D, and five ${s.whats} to serve this week. No ${s.who} can take two. The ${s.what} that is left goes to an outside firm at a fee. The table shows all costs in rupees.`;
const feeTable = (s: ReturnType<typeof pickTeam>, d: Fees) => grid(upper(s.who), labels(s.what, 5), [...d.t, d.fee], 'Cost (₹)', ['Fee outside']);
const feeWork = (s: ReturnType<typeof pickTeam>, d: Fees) => [
  { title: 'Fifth row', text: `the outside firm, with its fees ${d.fee.join(', ')}` },
  { title: 'Best plan', text: `${pairs(d.plan, 4)}; ${s.what} ${d.out + 1} goes outside` },
  { title: 'Cost', text: `${adding([...d.t, d.fee], d.plan)} = ${rupees(d.total)}` },
];
const withFees = figureTemplate({
  id: 'N06.lowest-cost-with-fees',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: again(400, (rng) => {
    const s = pickTeam(rng);
    const d = drawFees(rng);
    if (!d) return null;
    const square = [...d.t, d.fee];
    return {
      text: `${feeText(s)}\n\nWhat is the lowest total cost of the week?`,
      tables: [feeTable(s, d)],
      hints: ['The outside firm can be treated like a fifth person.', 'With five rows and five columns the table is square. No dummy is needed.'],
      working: feeWork(s, d),
      explanation: `The lowest cost is ${rupees(d.total)}. The fee row takes part in the choice like any other row. It must not be added at the end.`,
      answer: d.total,
      errors: [
        err(d.blind, 'Put zeros into the fifth row and added the fee at the end.', 'The fees differ, so they must take part in the choice.', true),
        ...rng.shuffle([
          err(d.naive, `Sent out the ${s.what} with the lowest fee.`, `This ${s.what} may be cheap for the firm’s own people.`),
          err(d.total - at(d.fee, d.out), 'Left out the fee.', `The ${s.what} that goes outside has to be paid for.`),
          err(rowDream(square), 'Took the lowest figure of each row.', `Then one ${s.what} is served twice and another not at all.`),
          err(worth(square, hasty(square)), 'Took the cheapest free pair each time.', 'The last pairs can become very dear.'),
        ]),
      ],
    };
  }),
  check: (q) => best(readGrid(q)).total,
});
const whoGoesOut = computedTextTemplate({
  id: 'N06.task-that-goes-outside',
  conceptId: 'c3',
  difficulty: 'complex',
  // Picked before the search: in one case of three the task with the lowest fee is the right one.
  build: (seeded) => { const lowest = seeded.int(0, 2) === 0; return again(1500, (rng) => {
    const s = pickTeam(rng);
    const d = drawFees(rng, lowest);
    if (!d) return null;
    const say = (j: number) => `${upper(s.what)} ${j + 1}`;
    const dear = d.fee.indexOf(Math.max(...d.fee));
    const others = rng.shuffle([0, 1, 2, 3, 4].filter((j) => j !== d.out && j !== d.cheap && j !== dear && j !== d.left));
    return {
      text: `${feeText(s)}\n\nThe total cost is to be as low as possible. Which ${s.what} goes to the outside firm?`,
      tables: [feeTable(s, d)],
      hints: ['The outside firm can be treated like a fifth person.', `A ${s.what} with a low fee may be cheap for the firm’s own people as well.`],
      working: [...feeWork(s, d), lowest ? { title: `If ${s.what} ${d.left + 1} went out, as a fifth row of zeros would say`, text: rupees(d.blind) } : { title: `If ${s.what} ${d.cheap + 1} went out, with the lowest fee`, text: `at best ${rupees(d.naive)}` }],
      explanation: `${say(d.out)}. Its fee of ${rupees(at(d.fee, d.out))} is ${lowest ? 'the lowest, but that alone does not decide. The costs of the other four count too, and here the total is lowest with this choice.' : `not the lowest. But with this choice the four ${s.whos} get cheaper work, and the total is lowest.`}`,
      correct: say(d.out),
      errors: uniqueBy([
        ...(lowest ? [] : [err(say(d.cheap), 'Looked for the lowest fee.', `With this choice the total is ${rupees(d.naive)}, not ${rupees(d.total)}.`, true)]),
        err(say(d.left), 'Solved the table with zeros in the fifth row.', `Then the fees play no part in the choice. The total would be ${rupees(d.blind)}, not ${rupees(d.total)}.`, lowest ? true : undefined),
        ...(dear === d.out ? [] : [err(say(dear), 'Looked at the highest fee.', 'A high fee is a reason to keep the work inside.')]),
        ...others.map((j) => err(say(j), 'Chose without solving the whole table.', 'Only a table with five rows compares all choices.')),
      ], say(d.out)),
    };
  })(seeded); },
  check(q) {
    const plan = at(best(readGrid(q)).plans, 0);
    return `${upper(/Which (\S+) goes/.exec(q.prompt.text)?.[1] ?? '')} ${at(plan, 4) + 1}`;
  },
});

// ---------------------------------------------------------------- c4: highest profit

const pairGain = figureTemplate({
  id: 'N06.profit-of-one-pair',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = rng.pick([{ firm: 'Tejaswini Books', goods: 'books' }, { firm: 'Panchali Pickles', goods: 'pickles' }, { firm: 'Gautami Lamps', goods: 'lamps' }]);
    const market = rng.step(200_000, 800_000, 50_000);
    const share = rng.pick([50, 60, 70, 80, 90]);
    const margin = rng.pick([10, 15, 20, 25]);
    const trip = rng.step(4_000, 20_000, 1_000);
    const [who, zone] = [rng.pick(['A', 'B', 'C']), rng.pick(['North', 'South', 'East', 'West'])];
    const sales = (market * share) / 100;
    const gain = (sales * margin) / 100;
    const salary = rng.step(10_000, 24_000, 2_000);
    if (gain <= (trip + salary) * 1.15) return null;
    return {
      text: `${s.firm} plans which salesperson gets which zone for its ${s.goods}. The ${zone} zone could bring sales of ${rupees(market)} a month. Salesperson ${who} reaches ${share}% of what a zone could bring. The firm earns ${margin}% of its sales before travel. Travel of salesperson ${who} in the ${zone} zone costs ${rupees(trip)}. The salary of ${rupees(salary)} a month is paid in any case.\n\nWhich profit stands in the cell “${who} – ${zone}” of the table?`,
      hints: ['Go from the sales of the zone to the sales of this person, then to the profit.'],
      working: [
        { title: 'Sales of the pair', text: `${rupees(market)} × ${share}% = ${rupees(sales)}` },
        { title: 'Earned on them', text: `${rupees(sales)} × ${margin}% = ${rupees(gain)}` },
        { title: 'Less travel', text: `${rupees(gain)} − ${rupees(trip)} = ${rupees(gain - trip)}` },
      ],
      explanation: `${rupees(gain - trip)}. The salary is the same in every plan, so it plays no part in the choice. The travel depends on the pair and belongs in the cell.`,
      answer: gain - trip,
      errors: [
        err(gain, 'Left out the travel.', 'It differs from pair to pair, so it changes the choice.', true),
        ...rng.shuffle([
          err(gain - trip - salary, 'Took off the salary as well.', 'The salary is paid in every plan. It does not depend on the pair.'),
          err((sales * margin) / 100 - ((market - sales) * margin) / 100, 'Took off the profit on the sales that are missed.', 'Sales that never come are no cost.'),
          err((market * margin) / 100 - trip, 'Used all sales of the zone.', `Salesperson ${who} reaches ${share}% of them.`),
          err(((sales - trip) * margin) / 100, 'Took the travel off the sales.', 'The travel is a cost. It comes off the profit in full.'),
          err(gain + trip, 'Added the travel.', 'Travel is a cost.'),
          err((market * margin) / 100, 'Used all sales of the zone and left out the travel.', 'Two steps are missing.'),
        ]),
      ],
    };
  },
  check: (q) => (((grab(q, /sales of ₹ ([\d,]+) a month/) * grab(q, /reaches (\d+)%/)) / 100) * grab(q, /earns (\d+)%/)) / 100 - grab(q, /zone costs ₹ ([\d,]+)\./),
});
const bestGain = figureTemplate({
  id: 'N06.best-profit-with-a-barred-pair',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: again(600, (rng) => {
    const s = pickTeam(rng);
    const full = draw(rng, 4, 5, 200, 900, 20);
    const free = richest(squared(full));
    const [r, c] = [0, at(at(free.plans, 0), 0)];
    const row = rng.int(0, 3);
    // The ban hits a pair of the best plan, or it would not matter.
    const [i, j] = rng.bool() ? [r, c] : [row, at(at(free.plans, 0), row)];
    const t = without(full, i, j);
    const b = richest(squared(t));
    if (b.plans.length !== 1 || b.total === free.total) return null;
    const plan = at(b.plans, 0);
    const greedy = gainOf(squared(t), hasty(turned(squared(t))));
    const loss = turned(squared(t));
    const small = Math.min(...plan.slice(0, 4).map((x, k) => at(at(t, k), x) as number));
    if (!(greedy < b.total)) return null;
    return {
      text: `${s.firm} has four ${s.whos}, A to D, and offers from five ${s.whats}. Each ${s.who} can take one. The table shows the profit of each pair. ${upper(s.who)} ${at(NAMES, i)} may not work for ${s.what} ${j + 1}. One offer has to be turned down, which costs nothing.\n\nWhat is the highest total profit?`,
      tables: [grid(upper(s.who), labels(s.what, 5), t, 'Profit (₹)')],
      hints: ['Which row is missing, and what profit does it bring?', 'Take all figures from the highest one, the zeros of the dummy row too. The barred pair stays barred.'],
      working: [
        { title: 'Dummy row', text: 'five times a profit of 0' },
        { title: 'Relative losses', text: `each figure taken from ${count(top(t))}; the dummy row holds ${count(top(t))}` },
        { title: 'Best plan', text: `${pairs(plan, 4)}; ${s.what} ${at(plan, 4) + 1} is turned down` },
        { title: 'Profit', text: `${adding(t, plan, 4)} = ${rupees(b.total)}` },
      ],
      explanation: `The highest profit is ${rupees(b.total)}. Without the ban it would be ${rupees(free.total)}.`,
      answer: b.total,
      errors: [
        rng.bool() ? err(greedy, 'Took the most profitable free pair each time.', 'The first choices can leave poor pairs for the last ones.', true) : err(free.total, 'Used the barred pair.', `${upper(s.who)} ${at(NAMES, i)} may not work for ${s.what} ${j + 1}.`, true),
        ...rng.shuffle([
          err(sum(t.map((x) => Math.max(...x.map((y) => y ?? 0)))), 'Took the highest figure of each row.', `Two ${s.whos} would then go to the same ${s.what}.`),
          err(b.total - small, 'Left one more offer out.', `All four ${s.whos} can work.`),
          err(best(loss).total, 'Gave the total of the relative losses.', 'Go back to the first table for the profit.'),
        ]),
      ],
    };
  }),
  check: (q) => richest(squared(readGrid(q))).total,
});

// ---------------------------------------------------------------- c5: several best plans

const planWord = (n: number) => `${n} plan${n === 1 ? '' : 's'}`;
const manyPlans = computedTextTemplate({
  id: 'N06.number-of-best-plans',
  conceptId: 'c5',
  difficulty: 'medium',
  // Picked before the search, so that all numbers come up alike.
  build: (seeded) => { const want = seeded.int(1, 4); return again(3000, (rng) => {
    const s = pickTeam(rng);
    const h = hungarian(draw(rng, 4, 4, 4, 11));
    const last = at(h.covered, h.covered.length - 1).table;
    const b = best(last);
    if (b.plans.length !== want) return null;
    const zeros = last.flat().filter((x) => x === 0).length;
    if (zeros > 9) return null;
    return {
      text: `${s.firm} has solved an assignment of four ${s.whos} to four ${s.whats} by the Hungarian method. The table below is the last one, and four lines are needed to cover its zeros.\n\nHow many different best plans are there?`,
      tables: [grid(upper(s.who), labels(s.what, 4), last, 'Last table')],
      hints: ['A best plan takes four zeros, one in each row and each column.', 'Begin with a line that has a single zero.'],
      working: b.plans.map((p, i) => ({ title: `Plan ${i + 1}`, text: pairs(p) })),
      explanation: `${planWord(want)}. ${want === 1 ? 'Only one choice of zeros uses each row and each column once.' : 'All of them have the same lowest total in the first table, so other points can decide.'}`,
      correct: planWord(want),
      errors: uniqueBy([
        ...rng.shuffle([1, 2, 3, 4].filter((x) => x !== want)).map((x, i) => err(planWord(x), x === 1 ? 'Stopped at the first plan.' : x > want ? 'Counted a choice that uses a line twice.' : 'Did not follow all choices of zeros.', x === 1 ? 'Look at rows that have more than one zero. Another choice may work too.' : 'Each plan needs one zero in every row and every column. List them one by one.', i === 0 ? true : undefined)),
      ], planWord(want)),
    };
  })(seeded); },
  check: (q) => planWord(best(readGrid(q)).plans.length),
});
const second = figureTemplate({
  id: 'N06.choice-between-best-plans',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build: again(1500, (rng) => {
    const s = pickTeam(rng);
    const t = draw(rng, 4, 4, 4, 14);
    const b = best(t);
    if (b.plans.length < 2 || b.plans.length > 3) return null;
    const km = draw(rng, 4, 4, 5, 40);
    const ways = b.plans.map((p) => ({ p, km: totalOf(km, p) })).sort((x, y) => x.km - y.km);
    const [low, next] = [at(ways, 0), at(ways, 1)];
    const least = best(km);
    if (low.km === next.km || least.total === low.km) return null;
    const last = at(ways, ways.length - 1);
    return {
      text: `${s.firm} sends four ${s.whos} to four ${s.whats}, one to each. The hours of work are to be as low as possible. If several plans take the same lowest hours, the one with the fewest kilometres of travel is used.\n\nHow many kilometres does the chosen plan take?`,
      tables: [grid(upper(s.who), labels(s.what, 4), t, 'Hours of work'), grid(upper(s.who), labels(s.what, 4), km, 'Kilometres of travel')],
      hints: ['First find all plans with the lowest hours. There is more than one.', 'The second table only decides between these plans.'],
      working: [
        { title: 'Lowest hours', text: `${b.total}, by ${word(ways.length)} plans` },
        ...ways.map((w) => ({ title: pairs(w.p), text: `${adding(km, w.p)} = ${w.km} km` })),
      ],
      explanation: `${low.km} km. The plan ${pairs(low.p)} is one of ${word(ways.length)} with ${b.total} hours, and it has the shortest way. Several best plans give the firm this choice at no cost.`,
      answer: low.km,
      errors: [
        rng.bool() ? err(last.km, 'Took the first best plan that turned up.', `Another plan with ${b.total} hours has fewer kilometres.`, true) : err(least.total, 'Looked for the fewest kilometres of all.', `That plan takes ${totalOf(t, at(least.plans, 0))} hours of work, not ${b.total}.`, true),
        ...rng.shuffle([
          err(low.km + b.total, 'Added the hours of work to the kilometres.', 'These are two different measures. Hours choose the plans, kilometres decide between them.'),
          err(next.km, 'Compared only some of the plans with the lowest hours.', `The plan ${pairs(low.p)} has fewer kilometres.`),
          err(rowDream(km), 'Added the lowest kilometres of each row.', 'This is no plan: a column may be used twice.'),
          err(worth(km, hasty(km)), 'Took the shortest free way each time.', 'The hours come first. Kilometres only decide between equal plans.'),
          err(least.total === last.km ? 0 : last.km, 'Took the first best plan that turned up.', `Another plan with ${b.total} hours has fewer kilometres.`),
        ]),
      ],
    };
  }),
  check(q) {
    const [t, km] = [readGrid(q, 0), readGrid(q, 1)];
    return Math.min(...best(t).plans.map((p) => totalOf(km, p)));
  },
});

// ---------------------------------------------------------------- c6: decisions built on an assignment

interface NewMachine { t: number[][]; before: number; after: number; old: Plan; now: Plan; leaves: number; one: number }
/** Four jobs, four old machines and a new one in the last column. */
function drawMachine(rng: Rng): NewMachine | null {
  const t = draw(rng, 4, 5, 150, 500, 10).map((r) => r.map((x, j) => (j === 4 ? Math.max(100, x - 60) : x)));
  const old = best(drop(t, 4));
  // A fifth row with zeros stands for the machine that gets no job.
  const now = best([...t, [0, 0, 0, 0, 0]]);
  if (old.plans.length !== 1 || now.plans.length !== 1 || old.total === now.total) return null;
  const [p, q] = [at(old.plans, 0), at(now.plans, 0)];
  const leaves = at(q, 4);
  const one = Math.max(...p.map((c, r) => at(at(t, r), c) - at(at(t, r), 4)));
  if (one <= 0) return null;
  return { t, before: old.total, after: now.total, old: p, now: q, leaves, one };
}
const machineHead = ['Machine 1', 'Machine 2', 'Machine 3', 'Machine 4', 'New'];
const machineText = 'has four jobs, A to D, which come up every week, and four machines. Each machine does one job. A new machine is on offer. It would take the place of one of the old ones. The table shows the cost of each job on each machine.';
const MACHINE_FIRMS = ['Gautami Gears', 'Varada Valves', 'Tejaswini Tools', 'Panchali Presses'];
const machineName = (c: number) => (c === 4 ? 'New' : String(c + 1));
const machinePlan = (p: Plan) => p.slice(0, 4).map((c, r) => `${at(NAMES, r)}–${machineName(c)}`).join(', ');
const newMachine = figureTemplate({
  id: 'N06.most-a-new-machine-is-worth',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: again(400, (rng) => {
    const firm = rng.pick(MACHINE_FIRMS);
    const d = drawMachine(rng);
    if (!d) return null;
    const gain = d.before - d.after;
    const all = sum(d.old.map((c, r) => Math.max(0, at(at(d.t, r), c) - at(at(d.t, r), 4))));
    return {
      text: `${firm} ${machineText}\n\nWhat is the most that the firm should pay in a week as rent for the new machine?`,
      tables: [grid('Job', machineHead, d.t, 'Cost of a week (₹)')],
      hints: ['Compare the best plan with the old machines and the best plan when all five are there.', 'With five machines and four jobs, one machine stays free. The other jobs may move too.'],
      working: [
        { title: 'Old machines only', text: `${machinePlan(d.old)}: ${rupees(d.before)}` },
        { title: 'With the new one', text: `${machinePlan(d.now)}: ${rupees(d.after)}; machine ${d.leaves + 1} goes` },
        { title: 'Most rent', text: `${count(d.before)} − ${count(d.after)} = ${rupees(gain)}` },
      ],
      explanation: `${rupees(gain)} a week. A new machine is worth the fall of the lowest total cost, not the saving on a single job.`,
      answer: gain,
      errors: [
        err(d.one, 'Moved one job to the new machine and left the others in place.', 'The other jobs can change their machines too.', true),
        ...rng.shuffle([
          err(all, 'Added the savings of all jobs on the new machine.', 'The new machine can do only one of them.'),
          err(d.before - rowDream(d.t), 'Compared with the lowest cost of each job.', 'Two jobs would then stand on one machine.'),
          err(at(at(d.t, d.now.indexOf(4)), 4), 'Gave the cost of the job on the new machine.', 'Only the fall of the total cost counts.'),
          err(gain + d.one, 'Counted the saving on the first job twice.', 'It is part of the fall of the total.'),
        ]),
      ],
    };
  }),
  check(q) { const t = readGrid(q); return best(drop(t, 4)).total - best([...t, [0, 0, 0, 0, 0]]).total; },
});
const whichGoes = computedTextTemplate({
  id: 'N06.machine-that-is-replaced',
  conceptId: 'c6',
  difficulty: 'complex',
  // Picked before the search: in one case of three the machine whose job is taken over is the one that goes.
  build: (seeded) => { const same = seeded.int(0, 2) === 0; return again(800, (rng) => {
    const firm = rng.pick(MACHINE_FIRMS);
    const d = drawMachine(rng);
    if (!d || d.leaves === 4) return null;
    const fresh = at(d.old, d.now.indexOf(4));
    const worst = [0, 1, 2, 3].map((c) => sum(d.t.map((r) => at(r, c))));
    const dear = worst.indexOf(Math.max(...worst));
    if ((fresh === d.leaves) !== same || (same && dear === d.leaves)) return null;
    const say = (c: number) => `Machine ${c + 1}`;
    return {
      text: `${firm} ${machineText}\n\nThe firm takes the new machine. Which old machine should it give up, if all four bring the same price?`,
      tables: [grid('Job', machineHead, d.t, 'Cost of a week (₹)')],
      hints: ['There are five machines for four jobs. Which line does the table need?', 'The machine beside the dummy job is not needed.'],
      working: [
        { title: 'Fifth row', text: 'a dummy job with zeros' },
        { title: 'Best plan', text: `${machinePlan(d.now)}: ${rupees(d.after)}` },
        { title: 'No job', text: say(d.leaves) },
      ],
      explanation: `${say(d.leaves)}. The new machine takes over job ${at(NAMES, d.now.indexOf(4))}, which machine ${fresh + 1} did before. ${same ? 'The other three machines keep their jobs, as no exchange among them would make the total lower.' : `But machine ${fresh + 1} gets another job then, and machine ${d.leaves + 1} is not needed.`}`,
      correct: say(d.leaves),
      errors: uniqueBy([
        ...(same ? [] : [err(say(fresh), 'Gave up the machine whose job the new one takes over.', 'This machine is still good for another job.', true)]),
        ...(dear === d.leaves ? [] : [err(say(dear), 'Gave up the machine with the highest costs in all.', 'A machine has to do only one job. Its other costs do not matter.', same ? true : undefined)]),
        ...rng.shuffle([0, 1, 2, 3].filter((c) => c !== d.leaves && c !== fresh && c !== dear)).map((c) => err(say(c), 'Chose without solving the table with the new machine.', 'A dummy job shows which machine is not needed.')),
      ], say(d.leaves)),
    };
  })(seeded); },
  check(q) { const t = readGrid(q); return `Machine ${at(at(best([...t, [0, 0, 0, 0, 0]]).plans, 0), 4) + 1}`; },
});

// ---------------------------------------------------------------- c7: round trips

const VANS = [
  { firm: 'Gautami Gas', what: 'A lorry', unit: 'km' },
  { firm: 'Tejaswini Books', what: 'A van', unit: 'km' },
  { firm: 'Panchali Pickles', what: 'A van', unit: 'km' },
  { firm: 'Varada Lifts', what: 'An engineer', unit: 'km' },
] as const;
const towns = (rng: Rng, n: number, low = 10, high = 60): (number | null)[][] => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_x, j) => (i === j ? null : rng.int(low, high))));
const setText = (xs: readonly number[]) => listed([...xs].sort((a, b) => a - b).map((x) => at(LETTERS, x)));
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const legText = ([a, b]: Leg) => `${at(LETTERS, a)}–${at(LETTERS, b)}`;
const smallRound = computedTextTemplate({
  id: 'N06.towns-of-a-small-round',
  conceptId: 'c7',
  difficulty: 'medium',
  build: again(400, (rng) => {
    const v = rng.pick(VANS);
    const order = rng.shuffle([0, 1, 2, 3, 4, 5, 6]);
    const size = rng.int(3, 4);
    const [one, two] = [order.slice(0, size), order.slice(size)];
    const plan = [...LETTERS.keys()].map((x) => { const g = one.includes(x) ? one : two; return at(g, (g.indexOf(x) + 1) % g.length); });
    const start = rng.int(0, 6);
    const own = one.includes(start) ? one : two;
    const other = one.includes(start) ? two : one;
    const [n1, n2] = [at(plan, start), at(plan, at(plan, start))];
    const swap = [...own.filter((x) => x !== n2), at(other, 0)];
    return {
      text: `${v.what} of ${v.firm} has to visit seven towns in one round trip. The assignment of “next towns” with the lowest total gives these legs:\n\n${rng.shuffle([...LETTERS.keys()]).map((x) => legText([x, at(plan, x)])).join(', ')}\n\nThe plan falls into small rounds. Which towns belong to the round of town ${at(LETTERS, start)}?`,
      hints: [`Start in ${at(LETTERS, start)} and follow the legs until you are back.`],
      working: [{ title: 'Follow the legs', text: `${[...own.keys()].reduce<number[]>((s) => [...s, at(plan, at(s, s.length - 1))], [start]).map((x) => at(LETTERS, x)).join('–')}` }, { title: 'The other round', text: setText(other) }],
      explanation: `${setText(own)}. The vehicle would come back to ${at(LETTERS, start)} without seeing ${setText(other)}. So this plan is no round trip, but its total is a lower limit for every round trip.`,
      correct: setText(own),
      errors: uniqueBy([
        err(setText([start, n1, ...(own.length === 4 ? [n2] : [])]), 'Stopped before the round was closed.', `The last town must lead back to ${at(LETTERS, start)}.`, true),
        err(setText(swap), 'Lost the way at one leg.', 'Each leg begins where the last one ended.'),
        err(setText([...own, at(other, 0)]), 'Added a town from the other round.', 'No leg leads there from this round.'),
        err(setText(own.slice(0, own.length - 1).concat(at(other, 1))), 'Lost the way at one leg.', 'Each leg begins where the last one ended.'),
      ], setText(own)),
    };
  }),
  check(q) {
    const legs = new Map([...(q.prompt.text.split('\n\n')[1] ?? '').matchAll(/([A-G])–([A-G])/g)].map((m) => [m[1] ?? '', m[2] ?? '']));
    const start = /round of town ([A-G])/.exec(q.prompt.text)?.[1] ?? '';
    const seen = [start];
    for (let x = legs.get(start) ?? start; x !== start; x = legs.get(x) ?? start) seen.push(x);
    return listed(seen.sort());
  },
});
const shortest = figureTemplate({
  id: 'N06.shortest-round-of-five-towns',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build: again(1500, (rng) => {
    const v = rng.pick(VANS);
    const t = towns(rng, 5);
    const w = byBranches(t);
    const root = at(w.branches, 0);
    if (root.end !== 'split' || root.tie || w.branches.length > 4) return null;
    const small = smallest(root.rounds);
    const near = nearestRound(t);
    const nearKm = sum(legsOf(near).map(([a, b]) => at(at(t, a), b) ?? NaN));
    if (nearKm === w.total) return null;
    const others = [...new Set(allRounds(t).map((x) => x.total))].sort((a, b) => a - b);
    return {
      text: `${v.what} of ${v.firm} starts in town A, visits the towns B, C, D and E once each and comes back to A. The table shows the distances. One-way roads make some ways longer than the way back.\n\nHow long is the shortest round trip?`,
      tables: [townTable(t, 'Distance (km)')],
      hints: ['Solve the assignment of “next towns” first. Is the plan one round?', `The plan of ${root.total} km falls into two rounds. Bar the legs of the smaller one, one after the other.`],
      working: [
        { title: 'Assignment', text: `${townLegs(root.plan)}: ${root.total} km, but ${word(root.rounds.length)} rounds` },
        ...w.branches.slice(1).map((b) => ({ title: `Without ${b.barred.map(legText).join(' and ')}`, text: `${b.total} km, ${b.rounds.length === 1 ? 'one round' : 'more than one round'}` })),
        { title: 'Shortest round', text: `${townRound(w.round)}: ${w.total} km` },
      ],
      explanation: `${w.total} km. A round trip has to leave out at least one leg of the small round ${townRound(small)}. So one of the branches must hold the shortest one.`,
      answer: w.total,
      errors: [
        err(root.total, 'Stopped at the assignment.', 'Its legs form two rounds. The vehicle would never reach all towns.', true),
        ...rng.shuffle([
          err(nearKm, 'Always drove to the nearest town that was left.', 'This rule often ends with a long way home.'),
          err(w.total - (at(at(t, at(w.round, 4)), at(w.round, 0)) ?? 0), 'Forgot the way home.', 'The trip ends where it began.'),
          err(rowDream(t), 'Added the shortest way out of each town.', 'Two of these ways may lead to the same town.'),
          err(at(others, 1), 'Took a good round without a proof.', 'Another branch holds a shorter one.'),
        ]),
      ],
    };
  }),
  check: (q) => Math.min(...allRounds(readTowns(q)).map((x) => x.total)),
});
const branchText = { done: (km: number) => `The round of ${km} km is the shortest`, split: (k: number) => `Branch ${k} has to be split further`, low: (km: number) => `The shortest round has ${km} km`, all: 'Every branch has to be split further' };
const branches = computedTextTemplate({
  id: 'N06.what-the-branches-prove',
  conceptId: 'c7',
  difficulty: 'complex',
  build: (seeded) => { const open = seeded.bool(); return again(3000, (rng) => {
    const v = rng.pick(VANS);
    const t = towns(rng, 6);
    // Quick look first: a list of all 720 plans takes longer.
    if (roundsOf(hungarian(t).plan).length === 1) return null;
    const root = at(byBranches(t).branches, 0);
    if (root.end !== 'split' || root.tie) return null;
    const small = smallest(root.rounds);
    const kids = legsOf(small).map((leg) => { const b = best(bar(t, [leg])); return { leg, total: b.total, one: b.plans.some((p) => roundsOf(p).length === 1), single: b.plans.length === 1 }; });
    if (kids.some((k) => !k.single || !Number.isFinite(k.total)) || new Set(kids.map((k) => k.total)).size !== kids.length) return null;
    const rounds = kids.filter((k) => k.one);
    const broken = kids.filter((k) => !k.one);
    if (rounds.length === 0 || broken.length === 0) return null;
    const r = Math.min(...rounds.map((k) => k.total));
    const cheap = broken.filter((k) => k.total < r);
    if (open ? cheap.length !== 1 : cheap.length !== 0) return null;
    const no = (k: (typeof kids)[number]) => kids.indexOf(k) + 1;
    const other = at(broken, 0);
    const right = open ? branchText.split(no(at(cheap, 0))) : branchText.done(r);
    return {
      text: `${v.what} of ${v.firm} has to visit six towns in one round trip. The assignment of “next towns” takes ${root.total} km but falls into small rounds. The smallest one is ${townRoundOf(small)}. In each branch one of its legs is barred, and the assignment is solved again.\n\nWhat follows from the table?`,
      tables: [table(['Branch', 'Barred leg', 'Lowest total (km)', 'Result'], kids.map((k, i) => [String(i + 1), legText(k.leg), String(k.total), k.one ? 'one round' : 'small rounds']), 'Branches')],
      hints: ['No round trip in a branch is shorter than the lowest total of this branch.', 'Compare the shortest single round with the branches that fall into small rounds.'],
      working: [
        { title: 'Shortest single round so far', text: `${r} km` },
        ...broken.map((k) => ({ title: `Branch ${no(k)}`, text: k.total < r ? `may still hold a round from ${k.total} km on, below ${r}` : `no round below ${k.total} km, so it cannot win` })),
      ],
      explanation: open ? `${right}. A round in it could still be shorter than ${r} km. The other branches are settled.` : `${right}. No branch can hold a shorter one, as its lowest total is a lower limit for all its rounds.`,
      correct: right,
      errors: uniqueBy([
        open ? err(branchText.done(r), 'Stopped at the first single round.', `Branch ${no(at(cheap, 0))} starts at ${at(cheap, 0).total} km. It could hold a shorter round.`, true) : err(branchText.split(no(other)), 'Went on with a branch that cannot win.', `All rounds of this branch have ${other.total} km or more.`, true),
        err(branchText.low(root.total), 'Took the first assignment for a round trip.', 'It falls into small rounds. Its total is only a lower limit.'),
        err(branchText.all, 'Went on without comparing.', `A branch with a single round is settled. So is a branch that starts at ${r} km or more.`),
        err(branchText.low(Math.min(...kids.map((k) => k.total)) === r ? root.total + 1 : Math.min(...kids.map((k) => k.total))), 'Took the lowest total of all branches.', 'This branch falls into small rounds.'),
      ], right),
    };
  })(seeded); },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ no: Number(r[0]), km: Number(r[2]), one: r[3] === 'one round' }));
    const r = Math.min(...rows.filter((x) => x.one).map((x) => x.km));
    const open = rows.filter((x) => !x.one && x.km < r);
    return open.length > 0 ? branchText.split(at(open, 0).no) : branchText.done(r);
  },
});
const townRoundOf = (order: readonly number[]) => [...order, at(order, 0)].map((x) => at(LETTERS, x)).join('–');

// ---------------------------------------------------------------- c8: crews

const hoursText = (min: number) => `${Math.floor(min / 60)} ${Math.floor(min / 60) === 1 ? 'hour' : 'hours'}${min % 60 > 0 ? ` ${min % 60} minutes` : ''}`;
const oneWait = computedTextTemplate({
  id: 'N06.wait-between-two-flights',
  conceptId: 'c8',
  difficulty: 'easy',
  build(rng) {
    const l = pickLine(rng);
    const [lands, leaves, rest] = [rng.step(9 * 60, 23 * 60 + 45, 15), rng.step(5 * 60, 21 * 60, 15), rng.int(4, 7)];
    const w = waitFor(lands, leaves, rest * 60);
    const raw = (((leaves - lands) % 1440) + 1440) % 1440;
    if (raw === 0 || (raw < rest * 60 && raw < 60)) return null;
    const next = leaves <= lands;
    return {
      text: `A crew of ${l.firm} lives in ${l.x}. It lands in ${l.y} at ${clock(lands)}. The flight back leaves ${l.y} at ${clock(leaves)} each day. The crew needs at least ${rest} hours of rest between two flights.\n\nHow long does the crew wait in ${l.y}?`,
      hints: ['Count from the landing to the next departure. Is there enough time to rest?'],
      working: [
        { title: 'To the next departure', text: hoursText(raw) },
        { title: 'Rest', text: raw >= rest * 60 ? `at least ${rest} hours, so the crew can take it` : `less than ${rest} hours, so the crew takes the flight a day later: +24 hours` },
        { title: 'Wait', text: hoursText(w) },
      ],
      explanation: `${hoursText(w)}. ${raw >= rest * 60 ? (next ? 'The flight leaves on the next day.' : 'The flight leaves on the same day.') : 'Without enough rest the crew cannot fly. It has to wait a day longer.'}`,
      correct: hoursText(w),
      errors: uniqueBy([
        raw >= rest * 60 ? err(hoursText(raw + 1440), 'Waited a day too long.', `${hoursText(raw)} are enough for the rest.`, true) : err(hoursText(raw), 'Left out the rule for the rest.', `The crew needs at least ${rest} hours.`, true),
        err(hoursText(1440 - raw), 'Counted from the departure to the landing.', 'The wait begins with the landing.'),
        err(hoursText(w + 60), 'Miscounted by an hour.', 'Go to midnight first, and then on to the departure.'),
        err(hoursText(w > 720 ? w - 720 : w + 720), 'Mixed up morning and evening.', 'The times run from 00:00 to 23:59.'),
      ], hoursText(w)),
    };
  },
  check(q) {
    const g = (re: RegExp) => re.exec(q.prompt.text)?.[1];
    return hoursText(waitFor(unclock(g(/lands in \S+ at (\d\d:\d\d)/)), unclock(g(/leaves \S+ at (\d\d:\d\d)/)), Number(g(/at least (\d) hours/)) * 60));
  },
});
const homeText = (city: string, h: number) => `In ${city}, with a wait of ${h} ${h === 1 ? 'hour' : 'hours'}`;
const home = computedTextTemplate({
  id: 'N06.home-of-the-crew',
  conceptId: 'c8',
  difficulty: 'medium',
  build: (seeded) => { const inX = seeded.bool(); return again(300, (rng) => {
    const l = pickLine(rng);
    const rest = rng.int(4, 6);
    const { out, back } = drawFlights(rng, l, 1);
    const [f, b] = [at(out, 0), at(back, 0)];
    const w = waits(out, back, rest);
    // Home in X means a wait in Y.
    const [x, y] = [at(at(w.inY, 0), 0), at(at(w.inX, 0), 0)];
    if (x === y || x < y !== inX) return null;
    const right = inX ? homeText(l.x, x) : homeText(l.y, y);
    const short = (lands: number, leaves: number) => ((((leaves - lands) % 1440) + 1440) % 1440) / 60;
    return {
      text: `One crew of ${l.firm} is to fly flight 1 from ${l.x} to ${l.y} and flight A from ${l.y} to ${l.x}. Both run every day. A crew that lives in ${l.x} takes flight 1 first and waits in ${l.y}. A crew that lives in ${l.y} takes flight A first and waits in ${l.x}. It needs at least ${rest} hours of rest between the flights.\n\nWhere should this crew live, if it is to wait as short as possible away from home?`,
      tables: flightTables(l, out, back),
      hints: [`Work out two waits: from the landing in ${l.y} to flight A, and from the landing in ${l.x} to flight 1.`],
      working: [
        { title: `Home in ${l.x}`, text: `lands in ${l.y} at ${clock(f.lands)}, leaves at ${clock(b.leaves)}: ${x} hours` },
        { title: `Home in ${l.y}`, text: `lands in ${l.x} at ${clock(b.lands)}, leaves at ${clock(f.leaves)}: ${y} hours` },
      ],
      explanation: `${right}. The table for the assignment holds the shorter wait of each pair, together with the home it belongs to.`,
      correct: right,
      errors: uniqueBy([
        err(inX ? homeText(l.y, x) : homeText(l.x, y), 'Mixed up the home and the place of the wait.', 'A crew waits in the city where it does not live.', true),
        err(inX ? homeText(l.y, y) : homeText(l.x, x), 'Took the longer wait.', 'The other home gives a shorter wait.'),
        err(inX ? homeText(l.x, 24 - short(f.lands, b.leaves)) : homeText(l.y, 24 - short(b.lands, f.leaves)), 'Counted from the departure to the landing.', 'The wait begins with the landing.'),
        err(inX ? homeText(l.x, x + 24) : homeText(l.y, y + 24), 'Waited a day too long.', 'The rest is long enough without it.'),
      ], right),
    };
  })(seeded); },
  check(q) {
    const { out, back } = readFlights(q);
    const w = waits(out, back, grab(q, /at least (\d) hours/));
    const m = /from (\S+) to (\S+) and flight A/.exec(q.prompt.text);
    const [x, y] = [at(at(w.inY, 0), 0), at(at(w.inX, 0), 0)];
    return x < y ? homeText(m?.[1] ?? '', x) : homeText(m?.[2] ?? '', y);
  },
});
const crews = figureTemplate({
  id: 'N06.shortest-waits-of-all-crews',
  conceptId: 'c8',
  difficulty: 'complex',
  format: { ...COUNT, text: (n) => `${count(n)} hours` },
  build: again(600, (rng) => {
    const l = pickLine(rng);
    const rest = rng.int(4, 6);
    const { out, back } = drawFlights(rng, l, 4);
    const w = waits(out, back, rest);
    const b = best(w.least);
    const plan = at(b.plans, 0);
    const [x, y] = [best(w.inY).total, best(w.inX).total];
    if (b.total === x || b.total === y) return null;
    const who = plan.map((j, i) => (at(at(w.inY, i), j) <= at(at(w.inX, i), j) ? l.x : l.y));
    return {
      text: `${l.firm} flies four times a day from ${l.x} to ${l.y} (flights 1 to 4) and four times back (flights A to D). Each crew takes one flight out and one flight home. It can live in either city and needs at least ${rest} hours of rest before it flies home.\n\nThe crews are to wait as few hours as possible away from home. What is the lowest total?`,
      tables: flightTables(l, out, back),
      hints: ['Work out two waits for each pair, one for each home. Keep the shorter one.', 'Then solve the table of the shorter waits as an assignment.'],
      working: [
        { title: 'Shorter waits (hours)', text: w.least.map((r, i) => `${i + 1}: ${r.join(', ')}`).join('; ') },
        { title: 'Best pairs', text: plan.map((j, i) => `${i + 1}–${at(NAMES, j)} (${at(who, i)})`).join(', ') },
        { title: 'Total', text: `${adding(w.least, plan)} = ${b.total}` },
      ],
      explanation: `${b.total} hours. The city in brackets is the home of the crew. If all crews had to live in one city, the total would be ${Math.min(x, y)} hours at best.`,
      answer: b.total,
      errors: [
        err(Math.min(x, y), 'Let all crews live in one city.', 'Each pair can have its own home.', true),
        ...rng.shuffle([
          err(Math.max(x, y), `Let all crews live in ${x > y ? l.x : l.y}.`, 'Each pair can have its own home.'),
          err(rowDream(w.least), 'Took the shortest wait of each row.', 'Two crews would then take the same flight home.'),
          err(worth(w.least, inTurn(w.least)), 'Gave each flight its best partner, one after the other.', 'The last flights then get long waits.'),
          err(colDream(w.least), 'Took the shortest wait of each column.', 'One flight would then have two crews.'),
          err(sum(w.least.map((r, i) => at(r, i))), 'Joined the first flight with the first, the second with the second.', 'The order in the table says nothing about the waits.'),
        ]),
      ],
    };
  }),
  check(q) { const { out, back } = readFlights(q); return best(waits(out, back, grab(q, /at least (\d) hours/)).least).total; },
});
export const figureTemplates: Template[] = [
  size, nilLoads, generalRise, reductions, dummies, withFees, whoGoesOut, pairGain, bestGain, manyPlans, second,
  newMachine, whichGoes, smallRound, shortest, branches, oneWait, home, crews,
].map((t) => twoMarks(t));
