/**
 * C03 figure templates: direct and functional totals from a list (c2, c3), reading behaviour from a
 * table (c4), unit cost as output changes and the high-low split (c5), the cost of abnormal idle
 * time (c6), and the relevant and opportunity cost of a choice (c7).
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  RUPEES,
  amounts,
  cell,
  computedTextTemplate,
  count,
  err,
  figureTemplate,
  grab,
  money,
  pickFirm,
  pickProduct,
  readNumber,
  rupees,
  sum,
  val,
  type FigureParts,
} from './costing.shared';

// ---------------------------------------------------------------- c2 and c3: totals from a list

export const directTotalTemplate = figureTemplate({
  id: 'C03.total-direct-cost',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const n = {
      timber: rng.step(60000, 160000, 1000),
      oil: rng.step(3000, 12000, 500),
      carp: rng.step(40000, 110000, 1000),
      sup: rng.step(15000, 35000, 1000),
      design: rng.step(5000, 25000, 1000),
      rent: rng.step(20000, 50000, 1000),
    };
    const answer = n.timber + n.carp + n.design;
    return {
      text: `${f} is costing a special order for wooden cabins. The costs of the period are shown below. What is the total direct cost of the order?`,
      tables: [money([['Timber used in the cabins', n.timber], ['Lubricating oil for the machines', n.oil], ['Wages of carpenters on the order', n.carp], ['Salary of the factory supervisor', n.sup], ['Design fee paid for this order only', n.design], ['Factory rent', n.rent]])],
      hints: ['Which costs belong to this order alone?', 'There is one direct cost of each nature: material, employee and expense.'],
      working: [
        { title: 'Direct costs', text: `${rupees(n.timber)} + ${rupees(n.carp)} + ${rupees(n.design)} = ${rupees(answer)}` },
        { title: 'Left out', text: 'Oil, the supervisor’s salary and rent serve all the work of the factory: they are indirect.' },
      ],
      explanation: `Timber, the carpenters’ wages and the design fee can be traced to the order: ${rupees(answer)}.`,
      answer,
      errors: [
        err(n.timber + n.carp, 'Left out the design fee.', 'It is neither material nor wages, but it was paid for this order alone, so it is a direct expense.', true),
        err(answer + n.sup, 'Treated the supervisor’s salary as direct.', 'The supervisor looks after the whole factory.'),
        err(answer + n.oil, 'Treated the lubricating oil as direct material.', 'Oil serves the machines, not one order.'),
        err(answer + n.rent, 'Treated the factory rent as direct.', 'The rent is shared by all the work done there.'),
      ],
    };
  },
  check: (q) => val(q, 'Timber used in the cabins') + val(q, 'Wages of carpenters on the order') + val(q, 'Design fee paid for this order only'),
});

export const sellingDistributionTemplate = figureTemplate({
  id: 'C03.selling-or-distribution-total',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    type Line = readonly [string, number];
    const selling: readonly Line[] = [['Advertisement', rng.step(20000, 60000, 1000)], ['Commission to salespeople', rng.step(15000, 45000, 1000)], ['Showroom rent', rng.step(12000, 30000, 1000)]];
    const dist: readonly Line[] = [['Fuel for delivery vans', rng.step(10000, 35000, 1000)], ['Rent of the finished goods godown', rng.step(12000, 32000, 1000)], ['Wages of delivery drivers', rng.step(14000, 36000, 1000)]];
    const office = rng.step(20000, 50000, 1000);
    const want = rng.pick(['selling', 'distribution'] as const);
    const [own, other] = want === 'selling' ? [selling, dist] : [dist, selling];
    const total = (xs: readonly Line[]) => sum(xs.map((x) => x[1]));
    const answer = total(own);
    const slip = rng.pick(own);
    const added = rng.pick(other);
    return {
      text: `From the costs of ${f} for the month, find the total ${want} cost.`,
      tables: [money(rng.shuffle([...selling, ...dist, ['Rent of the general office', office] as Line]))],
      hints: ['Selling costs win orders. Distribution costs store the finished goods and carry them to customers.'],
      working: [
        { title: want === 'selling' ? 'Selling' : 'Distribution', text: `${own.map((x) => `${x[0]} ${rupees(x[1])}`).join('; ')}` },
        { title: 'Total', text: `${own.map((x) => rupees(x[1])).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The total ${want} cost is ${rupees(answer)}. The office rent is an administration cost, and the other three items belong to ${want === 'selling' ? 'distribution' : 'selling'}.`,
      answer,
      errors: [
        err(answer + added[1], `Included ${added[0].charAt(0).toLowerCase()}${added[0].slice(1)}.`, `This is a ${want === 'selling' ? 'distribution' : 'selling'} cost.`, true),
        err(answer + total(other), 'Took selling and distribution together.', `Only the ${want} cost is asked for.`),
        err(answer - slip[1], `Left out ${slip[0].charAt(0).toLowerCase()}${slip[0].slice(1)}.`, `This is a ${want} cost.`),
        err(answer + office, 'Included the office rent.', 'It is an administration cost.'),
        err(total(other), `Found the ${want === 'selling' ? 'distribution' : 'selling'} cost instead.`, `The question asks for the ${want} cost.`),
      ],
    };
  },
  check(q) {
    const labels = / total selling cost/.test(q.prompt.text)
      ? ['Advertisement', 'Commission to salespeople', 'Showroom rent']
      : ['Fuel for delivery vans', 'Rent of the finished goods godown', 'Wages of delivery drivers'];
    return sum(labels.map((l) => val(q, l)));
  },
});

// ---------------------------------------------------------------- c4: behaviour from a table

type Kind = 'fixed' | 'variable' | 'semi-variable';
const KINDS: Kind[] = ['fixed', 'variable', 'semi-variable'];
const NAMES = ['Cost P', 'Cost Q', 'Cost R', 'Cost S'] as const;

const behaviourOf = (x: readonly number[], c: readonly number[]): Kind => {
  const [x1 = NaN, x2 = NaN] = x;
  const [c1 = NaN, c2 = NaN] = c;
  return c1 === c2 ? 'fixed' : Math.abs(c1 / x1 - c2 / x2) < 1e-9 ? 'variable' : 'semi-variable';
};
const KIND_WHY: Record<Kind, string> = {
  fixed: 'its total is the same at every output, so it is fixed',
  variable: 'its total rises in the same proportion as output, so it is variable',
  'semi-variable': 'its total rises, but by a smaller proportion than output, so it is semi-variable',
};

export const behaviourTableTemplate = computedTextTemplate({
  id: 'C03.behaviour-from-a-table',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const base = rng.step(500, 2000, 500);
    const outputs = [base, base * 2, base * 3];
    const want = rng.pick(KINDS);
    const kinds = rng.shuffle([...KINDS, rng.pick(KINDS.filter((k) => k !== want))]);
    const rows = kinds.map((k) => {
      const f = rng.step(8000, 40000, 1000);
      const v = rng.int(4, 25);
      return outputs.map((x) => (k === 'fixed' ? f : k === 'variable' ? v * x : f + v * x));
    });
    const at = kinds.indexOf(want);
    const near: Kind = want === 'semi-variable' ? 'variable' : 'semi-variable';
    const key = kinds.indexOf(near);
    return {
      text: `The table shows four costs of a factory at three levels of output. Which of them is a ${want} cost?`,
      tables: [table(['Total cost', ...outputs.map((x) => `${count(x)} units`)], rows.map((r, i) => [NAMES[i as 0], ...r.map(rupees)]))],
      hints: ['Compare the first two columns: output doubles. What happens to each cost?'],
      working: kinds.map((k, i) => ({ title: NAMES[i as 0], text: `From ${rupees(rows[i]?.[0] as number)} to ${rupees(rows[i]?.[1] as number)} when output doubles: ${KIND_WHY[k]}.` })),
      explanation: `${NAMES[at as 0]}: ${KIND_WHY[want]}.`,
      correct: NAMES[at as 0],
      errors: kinds.flatMap((k, i) => (i === at ? [] : [err(NAMES[i as 0] as string, `Took a ${k} cost for a ${want} one.`, `${NAMES[i as 0]}: ${KIND_WHY[k]}.`, i === key ? true : undefined)])),
    };
  },
  check(q) {
    const head = q.prompt.tables?.[0]?.head.slice(1).map(readNumber) ?? [];
    const want = /is a (.+) cost\?/.exec(q.prompt.text)?.[1];
    return NAMES.filter((n) => behaviourOf(head, [1, 2].map((c) => readNumber(cell(q, n, c)))) === want).join(' and ');
  },
});

// ---------------------------------------------------------------- c5: unit cost as output changes

export const totalCostTemplate = figureTemplate({
  id: 'C03.total-cost-at-an-output',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const fixed = rng.step(20000, 90000, 5000);
    const v = rng.int(20, 95);
    const units = rng.step(500, 3000, 100);
    const answer = fixed + v * units;
    return {
      text: `${f} has fixed costs of ${rupees(fixed)} a month. Each ${p.one} it makes adds a variable cost of ${rupees(v)}. What is the total cost of a month in which it makes ${count(units)} ${p.many}?`,
      hints: ['Work out the variable cost of all the units first.'],
      working: [
        { title: 'Variable cost', text: `${rupees(v)} × ${count(units)} = ${rupees(v * units)}` },
        { title: 'Total cost', text: `${rupees(fixed)} + ${rupees(v * units)} = ${rupees(answer)}` },
      ],
      explanation: `The fixed cost is paid once and the variable cost for every unit: ${rupees(answer)}.`,
      answer,
      errors: [
        err(v * units, 'Left out the fixed costs.', 'They are payable whatever the output.', true),
        err(v * units - fixed, 'Deducted the fixed costs.', 'They are added to the variable cost.'),
        err(fixed + v, 'Counted the variable cost of one unit only.', 'Every unit adds its own variable cost.'),
        err(2 * fixed + v * units, 'Counted the fixed costs twice.', 'They are paid once for the month.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + (amounts(q)[1] ?? NaN) * grab(q, /makes ([\d,]+) [a-z ]+\?/),
});

/** Two outputs that both divide a fixed cost exactly. */
function twoOutputs(rng: Rng): { q1: number; q2: number; fixed: number } {
  const [a, b] = rng.pick([[2, 3], [3, 4], [4, 5], [2, 5], [3, 5], [4, 6], [5, 8], [5, 4], [3, 2], [6, 5]] as const);
  const unit = rng.pick([200, 250, 500, 1000]);
  return { q1: a * unit, q2: b * unit, fixed: a * b * unit * rng.int(3, 12) };
}

export const unitCostTemplate = figureTemplate({
  id: 'C03.unit-cost-when-output-changes',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const { q1, q2, fixed } = twoOutputs(rng);
    const v = rng.int(25, 110);
    const [u1, answer] = [fixed / q1 + v, fixed / q2 + v];
    return {
      text: `At an output of ${count(q1)} ${p.many} a month, ${f} spends ${rupees(fixed)} on fixed costs and ${rupees(v * q1)} on variable costs. What will the total cost per unit be if output changes to ${count(q2)}?`,
      conventions: ['Total fixed cost and variable cost per unit do not change.'],
      hints: ['Which figure stays the same in total, and which stays the same per unit?'],
      working: [
        { title: 'Variable cost per unit', text: `${rupees(v * q1)} ÷ ${count(q1)} = ${rupees(v)}, the same at any output` },
        { title: 'Fixed cost per unit', text: `${rupees(fixed)} ÷ ${count(q2)} = ${rupees(fixed / q2)}` },
        { title: 'Total per unit', text: `${rupees(v)} + ${rupees(fixed / q2)} = ${rupees(answer)}` },
      ],
      explanation: `The fixed cost is spread over ${count(q2)} units instead of ${count(q1)}, so the unit cost moves from ${rupees(u1)} to ${rupees(answer)}.`,
      answer,
      errors: [
        err(u1, 'Kept the old cost per unit.', 'Fixed cost per unit changes when output changes.', true),
        err((fixed + v * q1) / q2, 'Kept the total variable cost unchanged.', 'Variable cost in total moves with output; only the cost per unit is steady.'),
        err(fixed / q1 + (v * q1) / q2, 'Kept fixed cost per unit and changed variable cost per unit.', 'It is the other way round.'),
        err(v, 'Left out the fixed cost.', 'Each unit bears a share of the fixed cost.'),
      ],
    };
  },
  check(q) {
    const [fixed = NaN, variable = NaN] = amounts(q);
    return fixed / grab(q, /changes to ([\d,]+)/) + variable / grab(q, /output of ([\d,]+)/);
  },
});

export const unitCostFromUnitTemplate = figureTemplate({
  id: 'C03.unit-cost-from-unit-cost',
  conceptId: 'c5',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const { q1, q2, fixed } = twoOutputs(rng);
    const v = rng.int(25, 110);
    const [f1, f2] = [fixed / q1, fixed / q2];
    const [u1, answer] = [f1 + v, f2 + v];
    return {
      text: `When ${f} makes ${count(q1)} ${p.many} a month, each costs ${rupees(u1)}. Of this, ${rupees(f1)} is fixed cost. What will each ${p.one} cost when output is ${count(q2)} a month?`,
      conventions: ['Total fixed cost and variable cost per unit do not change.'],
      hints: ['Turn the fixed cost per unit back into a total first.'],
      working: [
        { title: 'Total fixed cost', text: `${rupees(f1)} × ${count(q1)} = ${rupees(fixed)}` },
        { title: 'New fixed cost per unit', text: `${rupees(fixed)} ÷ ${count(q2)} = ${rupees(f2)}` },
        { title: 'Unit cost', text: `${rupees(u1)} - ${rupees(f1)} + ${rupees(f2)} = ${rupees(answer)}` },
      ],
      explanation: `The variable cost stays at ${rupees(v)} a unit. The fixed cost moves from ${rupees(f1)} to ${rupees(f2)} a unit, so each unit costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(u1, 'Assumed that the unit cost does not change.', 'The fixed part of it changes with output.', true),
        err((u1 * q1) / q2, 'Treated the whole cost as fixed.', 'Only part of the unit cost is fixed; the variable part stays the same for each unit.'),
        err(f1 + (v * q1) / q2, 'Changed the variable part and kept the fixed part.', 'Per unit, the variable part is steady and the fixed part changes.'),
        err((f1 * q2) / q1 + v, 'Moved the fixed cost per unit in the same direction as output.', 'More units mean less fixed cost for each.'),
      ],
    };
  },
  check(q) {
    const [u = NaN, f1 = NaN] = amounts(q);
    return u - f1 + (f1 * grab(q, /makes ([\d,]+)/)) / grab(q, /output is ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c5: high-low split

const HIGH_LOW = 'Use the months of highest and lowest output (the high-low method).';

interface HighLow {
  table: ReturnType<typeof table>;
  months: { x: number; c: number }[];
  hi: { x: number; c: number };
  lo: { x: number; c: number };
  v: number;
  fixed: number;
  cost: string;
}

/** Four months of a semi-variable cost. The two middle months lie a little off the line, as real figures do. */
function highLow(rng: Rng): HighLow | null {
  const v = rng.int(3, 18);
  const fixed = rng.step(6000, 30000, 500);
  const xs = rng.shuffle([rng.step(1000, 1800, 100), rng.step(2000, 2600, 100), rng.step(2700, 3300, 100), rng.step(3500, 4500, 100)]);
  const [low, high] = [Math.min(...xs), Math.max(...xs)];
  const months = xs.map((x) => ({ x, c: fixed + v * x + (x === low || x === high ? 0 : rng.pick([-1, 1]) * rng.step(300, 900, 100)) }));
  const hi = months.find((m) => m.x === high);
  const lo = months.find((m) => m.x === low);
  if (!hi || !lo || months.some((m) => m !== hi && m.c >= hi.c) || months.some((m) => m !== lo && m.c <= lo.c)) return null;
  const cost = rng.pick(['Power cost', 'Repairs cost', 'Inspection cost', 'Material handling cost']);
  return {
    table: table(['Month', 'Output (units)', cost], ['April', 'May', 'June', 'July'].map((m, i) => [m, count(months[i]?.x as number), rupees(months[i]?.c as number)])),
    months, hi, lo, v, fixed, cost,
  };
}

/** The split read back from the printed table. */
function readSplit(q: Parameters<typeof cell>[0]): { v: number; fixed: number } {
  const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ x: readNumber(r[1]), c: readNumber(r[2]) })).sort((a, b) => a.x - b.x);
  const [lo, hi] = [rows[0], rows[rows.length - 1]] as [{ x: number; c: number }, { x: number; c: number }];
  const v = (hi.c - lo.c) / (hi.x - lo.x);
  return { v, fixed: lo.c - v * lo.x };
}

const splitWorking = (h: HighLow) => ({
  title: 'Variable cost per unit',
  text: `(${rupees(h.hi.c)} - ${rupees(h.lo.c)}) ÷ (${count(h.hi.x)} - ${count(h.lo.x)}) = ${rupees(h.hi.c - h.lo.c)} ÷ ${count(h.hi.x - h.lo.x)} = ${rupees(h.v)}`,
});
const fixedWorking = (h: HighLow) => ({ title: 'Fixed part', text: `${rupees(h.hi.c)} - ${rupees(h.v)} × ${count(h.hi.x)} = ${rupees(h.fixed)}` });

export const highLowVariableTemplate = figureTemplate({
  id: 'C03.high-low-variable-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng): FigureParts | null {
    const h = highLow(rng);
    if (h === null) return null;
    return {
      text: `The ${h.cost.toLowerCase()} of a factory is semi-variable. From the figures below, what is its variable part for each unit?`,
      tables: [h.table],
      conventions: [HIGH_LOW],
      hints: ['Divide the change in cost by the change in output.'],
      working: [splitWorking(h)],
      explanation: `Between the lowest and the highest output only the variable part has changed, so the whole rise in cost is variable: ${rupees(h.v)} a unit.`,
      answer: h.v,
      errors: [
        err(h.hi.c / h.hi.x, 'Divided the highest cost by the highest output.', 'That figure also holds a share of the fixed part.', true),
        err(h.lo.c / h.lo.x, 'Divided the lowest cost by the lowest output.', 'That figure also holds a share of the fixed part.'),
        err(sum(h.months.map((m) => m.c)) / sum(h.months.map((m) => m.x)), 'Averaged the cost over all the output.', 'An average holds a share of the fixed part.'),
        err((h.hi.c - h.lo.c) / h.hi.x, 'Divided the change in cost by the highest output.', 'It must be divided by the change in output.'),
      ],
    };
  },
  check: (q) => readSplit(q).v,
});

export const highLowFixedTemplate = figureTemplate({
  id: 'C03.high-low-fixed-part',
  conceptId: 'c5',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng): FigureParts | null {
    const h = highLow(rng);
    if (h === null) return null;
    return {
      text: `The ${h.cost.toLowerCase()} of a factory is semi-variable. From the figures below, what is the fixed part of the cost for a month?`,
      tables: [h.table],
      conventions: [HIGH_LOW],
      hints: ['Find the variable part for each unit first.', 'Then take the variable cost of one of the two months away from its total cost.'],
      working: [splitWorking(h), fixedWorking(h)],
      explanation: `At ${count(h.hi.x)} units the variable part is ${rupees(h.v * h.hi.x)}. The rest of the cost, ${rupees(h.fixed)}, is fixed.`,
      answer: h.fixed,
      errors: [
        err(h.hi.c - h.v * h.lo.x, 'Took the variable cost of the lowest output away from the cost of the highest.', 'The cost and the output must be of the same month.', true),
        err(h.hi.c - h.lo.c, 'Gave the change in cost.', 'The change in cost is the variable part of the extra output.'),
        err(h.v * h.lo.x, 'Gave the variable cost of the lowest output.', 'The fixed part is what remains after it is deducted.'),
        err(h.lo.c, 'Took the lowest cost as the fixed part.', 'Even the lowest month includes some variable cost.'),
      ],
    };
  },
  check: (q) => readSplit(q).fixed,
});

export const highLowEstimateTemplate = figureTemplate({
  id: 'C03.high-low-estimate',
  conceptId: 'c5',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng): FigureParts | null {
    const h = highLow(rng);
    if (h === null) return null;
    const x = h.hi.x + rng.step(200, 800, 100);
    const answer = h.fixed + h.v * x;
    return {
      text: `The ${h.cost.toLowerCase()} of a factory is semi-variable. From the figures below, estimate this cost for a month in which ${count(x)} units are made.`,
      tables: [h.table],
      conventions: [HIGH_LOW, 'The fixed part and the variable part for each unit do not change.'],
      hints: ['Split the cost into its variable and fixed parts first.'],
      working: [splitWorking(h), fixedWorking(h), { title: 'Estimate', text: `${rupees(h.fixed)} + ${rupees(h.v)} × ${count(x)} = ${rupees(answer)}` }],
      explanation: `Only the variable part grows with output: ${rupees(h.fixed)} + ${rupees(h.v * x)} = ${rupees(answer)}.`,
      answer,
      errors: [
        err((h.hi.c / h.hi.x) * x, 'Raised the whole cost in proportion to output.', 'The fixed part does not grow with output.', true),
        err(h.v * x, 'Left out the fixed part.', 'It is payable at every output.'),
        err(h.hi.c + h.fixed + h.v * (x - h.hi.x), 'Added the fixed part to the cost of the highest month again.', 'The cost of that month already includes it.'),
        err(h.lo.c + h.v * x, 'Took the lowest cost as the fixed part.', 'Even the lowest month includes some variable cost.'),
      ],
    };
  },
  check(q) {
    const s = readSplit(q);
    return s.fixed + s.v * grab(q, /which ([\d,]+) units/);
  },
});

// ---------------------------------------------------------------- c6

export const abnormalIdleTemplate = figureTemplate({
  id: 'C03.cost-of-abnormal-idle-time',
  conceptId: 'c6',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const hours = rng.step(2000, 6000, 200);
    const pct = rng.pick([4, 5, 6, 8]);
    const normal = (hours * pct) / 100;
    const extra = rng.step(60, 400, 20);
    if (extra === normal || !Number.isInteger(normal)) return null;
    const idle = normal + extra;
    const rate = rng.int(60, 120);
    return {
      text: `Workers of ${f} were paid for ${count(hours)} hours at ${rupees(rate)} an hour. Idle time of ${pct}% of the hours paid is normal. Because of a machine breakdown the idle time was ${count(idle)} hours in all. What is the cost of abnormal idle time?`,
      conventions: ['Idle time is valued at the hourly wage.'],
      hints: ['How many of the idle hours were expected?'],
      working: [
        { title: 'Normal idle time', text: `${count(hours)} × ${pct}% = ${count(normal)} hours` },
        { title: 'Abnormal idle time', text: `${count(idle)} - ${count(normal)} = ${count(extra)} hours` },
        { title: 'Cost', text: `${count(extra)} × ${rupees(rate)} = ${rupees(extra * rate)}` },
      ],
      explanation: `Only the hours beyond the normal ${count(normal)} are abnormal. Their cost, ${rupees(extra * rate)}, is kept out of the cost of the product.`,
      answer: extra * rate,
      errors: [
        err(idle * rate, 'Treated all the idle time as abnormal.', `${count(normal)} hours were expected and are a normal cost.`, true),
        err(normal * rate, 'Gave the cost of normal idle time.', 'The question asks for the hours beyond the normal.'),
        err(extra * rate * (1 - pct / 100), 'Allowed for normal idle time a second time.', 'The normal hours have already been taken away.'),
        err((idle + normal) * rate, 'Added the normal hours to the idle time.', 'The idle time given already includes them.'),
      ],
    };
  },
  check(q) {
    const hours = grab(q, /paid for ([\d,]+) hours/);
    return (grab(q, /idle time was ([\d,]+)/) - (hours * grab(q, /of (\d+)% of/)) / 100) * (amounts(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- c7

export const relevantCostTemplate = figureTemplate({
  id: 'C03.relevant-cost-of-a-job',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const paid = rng.step(30000, 90000, 1000);
    const scrap = rng.step(4000, 20000, 500);
    const wages = rng.step(12000, 45000, 500);
    const hire = rng.step(5000, 20000, 500);
    const rent = rng.step(6000, 18000, 500);
    if (new Set([scrap, wages, hire, rent]).size < 4) return null;
    const answer = scrap + wages + hire;
    return {
      text: `${f} is asked to take up a special job. The figures collected for it are shown below. The material is in stock and has no other use, but it could be sold today. What is the relevant cost of the job?`,
      tables: [money([['Price paid for the material last year', paid], ['Amount the material would fetch today', scrap], ['Extra wages for the job', wages], ['Hire of a machine for the job', hire], ['Share of the factory rent', rent]])],
      conventions: ['The factory rent is the same whether or not the job is taken.'],
      hints: ['For each figure ask: will it be different if the job is refused?', 'What is really lost by using the material?'],
      working: [
        { title: 'Material', text: `Using it means losing ${rupees(scrap)}; the ${rupees(paid)} paid last year is sunk` },
        { title: 'Extra costs', text: `${rupees(wages)} + ${rupees(hire)} = ${rupees(wages + hire)}` },
        { title: 'Relevant cost', text: `${rupees(scrap)} + ${rupees(wages + hire)} = ${rupees(answer)}` },
      ],
      explanation: `The sale value of the material is an opportunity cost, and the wages and hire are extra. The price paid last year and the rent do not change. The relevant cost is ${rupees(answer)}.`,
      answer,
      errors: [
        err(paid + wages + hire, 'Used the price paid for the material last year.', 'That money is sunk; the job costs only what the material would fetch today.', true),
        err(wages + hire, 'Charged nothing for the material.', 'Using it means giving up what it would fetch today.'),
        err(answer + rent, 'Included the share of factory rent.', 'The rent is the same with or without the job.'),
        err(scrap + wages, 'Left out the hire of the machine.', 'The hire is paid only if the job is taken.'),
      ],
    };
  },
  check: (q) => val(q, 'Amount the material would fetch today') + val(q, 'Extra wages for the job') + val(q, 'Hire of a machine for the job'),
});

const SPACES = [
  { what: 'a hall', uses: ['Letting it for functions', 'Letting it as a store', 'Letting it to a coaching class'], own: 'as its own showroom' },
  { what: 'a plot of land beside its factory', uses: ['Letting it as a parking lot', 'Letting it to a plant nursery', 'Letting it to a timber dealer'], own: 'to keep its own goods' },
  { what: 'a spare machine', uses: ['Hiring it out to a printer', 'Hiring it out to a tool maker', 'Hiring it out to a training school'], own: 'for its own repairs' },
  { what: 'a small lorry', uses: ['Hiring it out to a grain dealer', 'Hiring it out to a builder', 'Hiring it out to a caterer'], own: 'for its own deliveries' },
] as const;

export const opportunityTemplate = figureTemplate({
  id: 'C03.opportunity-cost-of-a-choice',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, s] = [pickFirm(rng), rng.pick(SPACES)];
    const v = [0, 1, 2].map(() => rng.step(12000, 48000, 1000)) as [number, number, number];
    if (new Set(v).size < 3) return null;
    const sorted = [...v].sort((a, b) => b - a) as [number, number, number];
    return {
      text: `${f} owns ${s.what}, which can be put to only one use at a time. The table shows what each outside use would bring in every month. The firm decides to use it ${s.own}. What is the monthly opportunity cost of this decision?`,
      tables: [money(s.uses.map((u, i) => [u, v[i as 0]] as const), ['Outside use', 'Net income a month'])],
      hints: ['Only one of the outside uses could have been chosen. Which one?'],
      working: [{ title: 'Best alternative given up', text: `The highest of ${v.map(rupees).join(', ')} is ${rupees(sorted[0])}` }],
      explanation: `Opportunity cost is the value of the best alternative given up, not of all of them: ${rupees(sorted[0])}.`,
      answer: sorted[0],
      errors: [
        err(sum(v), 'Added all the alternatives.', 'Only one of them could have been taken up.', true),
        err(sorted[1], 'Took the second-best alternative.', 'The best alternative is the one given up.'),
        err(sorted[2], 'Took the least of the alternatives.', 'The best alternative is the one given up.'),
      ],
    };
  },
  check: (q) => Math.max(...(q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]))),
});

export const figureTemplates: Template[] = [
  directTotalTemplate,
  sellingDistributionTemplate,
  behaviourTableTemplate,
  totalCostTemplate,
  unitCostTemplate,
  unitCostFromUnitTemplate,
  highLowVariableTemplate,
  highLowFixedTemplate,
  highLowEstimateTemplate,
  abnormalIdleTemplate,
  relevantCostTemplate,
  opportunityTemplate,
] as Template[];
