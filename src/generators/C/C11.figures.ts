/**
 * C11 figure templates: measuring direct expenses, sharing overheads on a basis, and passing service
 * costs on by each method. The options are the exact results of named slips, and each `check` works the
 * figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { directDistribution, reciprocalDistribution, reciprocalTotals, stepDistribution, type ServiceDept } from '@/engine/costing/overheads';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { twoMarks } from './C10.shared';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, rupees, val } from './costing.shared';

const MAKING = ['Machining', 'Assembly', 'Pressing', 'Finishing', 'Moulding', 'Painting'] as const;
const PAIRS: [string, string][] = [['Stores', 'Repairs'], ['Canteen', 'Repairs'], ['Power House', 'Repairs'], ['Stores', 'Boiler House'], ['Canteen', 'Power House']];

// ---------------------------------------------------------------- c2: direct expenses

const directTotal = figureTemplate({
  id: 'C11.direct-expenses-of-a-product',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.step(4000, 12_000, 500);
    const rate = rng.int(3, 9);
    const hire = rng.step(20_000, 60_000, 1000);
    const design = rng.step(15_000, 45_000, 1000);
    const grant = rng.step(4000, 12_000, 1000);
    const penalty = rng.step(5000, 18_000, 1000);
    const interest = rng.step(6000, 20_000, 1000);
    const right = units * rate + hire + design - grant;
    return {
      text: `${pickFirm(rng)} gives these figures for one of its products for the year 2026-27. What are the direct expenses of the product, measured as CAS 10 requires?`,
      tables: [
        table(['Particulars', 'Details'], [
          ['Units made', count(units)],
          ['Royalty for each unit made', rupees(rate)],
          ['Hire of equipment used only for this product', rupees(hire)],
          ['Design charges for this year’s output', rupees(design)],
          ['Government grant received for the hire', rupees(grant)],
          ['Penalty paid for breaking a safety rule', rupees(penalty)],
          ['Interest on a loan taken to pay the design charges', rupees(interest)],
        ]),
      ],
      hints: ['Two of these items never enter direct expenses, and one is deducted.'],
      working: [
        { title: 'Royalty', text: `${count(units)} × ${rupees(rate)} = ${rupees(units * rate)}` },
        { title: 'Hire, net of the grant', text: `${rupees(hire)} − ${rupees(grant)} = ${rupees(hire - grant)}` },
        { title: 'Direct expenses', text: `${rupees(units * rate)} + ${rupees(hire - grant)} + ${rupees(design)} = ${rupees(right)}` },
      ],
      explanation: `Royalty, hire less the grant, and design charges come to ${rupees(right)}. A penalty and interest are not direct expenses.`,
      answer: right,
      errors: [
        err(right + penalty, 'Included the penalty.', 'Penalties are left out of direct expenses: they do not come from making the product.', true),
        err(right + interest, 'Included the interest.', 'A finance cost is never a direct expense.'),
        err(right + grant, 'Did not deduct the grant.', 'A grant towards a direct expense brings down the cost of the product.'),
        err(right - design, 'Left out the design charges.', 'They were paid for this product alone, so they are direct.'),
        err(right + 2 * grant, 'Added the grant.', 'The grant is help received; it lowers the cost.'),
      ],
    };
  },
  check: (q) =>
    val(q, 'Units made') * val(q, 'Royalty for each unit made') + val(q, 'Hire of equipment used only for this product') + val(q, 'Design charges for this year’s output') - val(q, 'Government grant received for the hire'),
});

const knowHow = figureTemplate({
  id: 'C11.know-how-for-the-year',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5, 8]);
    const expected = rng.step(60_000, 2_40_000, 20_000);
    const perUnit = rng.int(3, 14);
    const fee = expected * perUnit;
    const made = 500 * Math.round(((expected / years) * (rng.bool() ? 0.6 + 0.3 * rng.next() : 1.1 + 0.5 * rng.next())) / 500);
    return {
      text: `${pickFirm(rng)} paid ${rupees(fee)} once for the know-how to make a new valve. It expects to use it for ${years} years and to make ${count(expected)} valves with it in all. In the first year it made ${count(made)} valves. Under CAS 10, how much of the fee is a direct expense of the first year?`,
      hints: ['Spread the fee over the valves expected to gain from it.'],
      working: [
        { title: 'Fee per valve', text: `${rupees(fee)} ÷ ${count(expected)} = ${rupees(perUnit)}` },
        { title: 'First year', text: `${count(made)} × ${rupees(perUnit)} = ${rupees(made * perUnit)}` },
      ],
      explanation: `The fee is spread over the output it helps, ${rupees(perUnit)} a valve, so the first year bears ${rupees(made * perUnit)}.`,
      answer: made * perUnit,
      errors: [
        err(fee / years, 'Spread the fee evenly over the years.', 'The output expected is known, so the charge follows the valves made in the year.', true),
        err(fee, 'Charged the whole fee to the first year.', 'Later valves gain from it too.'),
        err(fee - made * perUnit, 'Gave the part carried to later years.', 'The question asks for the charge of the first year.'),
        err((fee / (expected - made)) * made, 'Divided the fee by the valves still to be made.', 'The rate rests on all the valves expected, including this year’s.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / grab(q, /make ([\d,]+) valves/)) * grab(q, /year it made ([\d,]+)/),
});

// ---------------------------------------------------------------- c4 and c5: bases and primary distribution

const BASES = ['Floor area (sq. m)', 'Number of employees', 'Value of machines (₹ lakh)', 'Light points'] as const;

const basisUsed = computedTextTemplate({
  id: 'C11.which-basis-was-used',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const names = rng.shuffle(MAKING).slice(0, 3).sort();
    const mix = () => rng.shuffle(rng.pick([[5, 3, 2], [4, 4, 2], [6, 3, 1], [5, 4, 1], [3, 3, 4], [2, 2, 6], [7, 2, 1]]));
    const ratios = BASES.map(() => mix());
    if (new Set(ratios.map((x) => x.join(':'))).size < 4) return null;
    const scale = [rng.step(50, 200, 50), rng.int(4, 12), rng.int(2, 9), rng.int(3, 9)];
    const at = rng.int(0, 3);
    const cost = rng.step(20_000, 90_000, 5000);
    const chosen = ratios[at] as number[];
    const right = BASES[at] as string;
    const firstShare = (i: number) => rupees((cost * ((ratios[i] as number[])[0] as number)) / 10);
    const wrong = [0, 1, 2, 3].filter((i) => i !== at);
    return {
      text: `At ${pickFirm(rng)} a shared overhead of ${rupees(cost)} was charged to three departments: ${names.map((x, i) => `${x} ${rupees((cost * (chosen[i] as number)) / 10)}`).join(', ')}. The table shows what is known about the departments. On which basis was the overhead shared?`,
      tables: [table(['Basis', ...names], BASES.map((b, i) => [b, ...(ratios[i] as number[]).map((x) => count(x * (scale[i] as number)))]))],
      hints: ['Find the ratio of the three charges, then look for the line with the same ratio.'],
      working: [
        { title: 'Ratio of the charges', text: `${chosen.map((x) => rupees((cost * x) / 10)).join(' : ')} = ${chosen.join(' : ')}` },
        { title: 'The matching line', text: `${right}: ${chosen.map((x) => count(x * (scale[at] as number))).join(' : ')} = ${chosen.join(' : ')}` },
      ],
      explanation: `Only ${right} stands in the ratio ${chosen.join(' : ')} of the charges.`,
      correct: right,
      errors: wrong.map((i, n) =>
        err(BASES[i] as string, 'Did not test the ratio on every department.', `On this basis ${names[0]} would bear ${firstShare(i)}, and the ratio would be ${(ratios[i] as number[]).join(' : ')}.`, n === 0 ? true : undefined),
      ),
    };
  },
  check: (q) => {
    const charged = amounts(q).slice(1, 4);
    const row = q.prompt.tables?.[0]?.rows.find((r) => {
      const xs = r.slice(1).map((c) => Number(c.replace(/,/g, '')));
      return xs.every((x, i) => Math.abs(x * (charged[0] as number) - (xs[0] as number) * (charged[i] as number)) < 1e-6);
    });
    return row?.[0] ?? '';
  },
});

const powerShare = figureTemplate({
  id: 'C11.power-by-horse-power-hours',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = rng.shuffle(MAKING).slice(0, 3).sort();
    const hp = names.map(() => rng.step(20, 90, 10));
    const hours = names.map(() => rng.step(100, 400, 50));
    const products = hp.map((h, i) => h * (hours[i] as number));
    const all = products.reduce((a, b) => a + b, 0);
    const at = rng.int(0, 2);
    const rate = rng.pick([2, 3, 4, 5]);
    const cost = all * rate;
    const own = (products[at] as number) * rate;
    const by = (xs: number[]) => (cost * (xs[at] as number)) / xs.reduce((a, b) => a + b, 0);
    const name = names[at] as string;
    return {
      text: `In ${pickMonth(rng)} the machines of ${pickFirm(rng)} used power costing ${rupees(cost)}. There is one meter for the whole factory. Power is shared on horse power times hours run. What is the charge to ${name}?`,
      tables: [table(['Department', 'Horse power', 'Hours run'], names.map((x, i) => [x, count(hp[i] as number), count(hours[i] as number)]))],
      hints: ['Multiply horse power by hours in each department first.'],
      working: [
        { title: 'Horse power hours', text: `${products.map((p) => count(p)).join(' + ')} = ${count(all)}` },
        { title: 'Rate', text: `${rupees(cost)} ÷ ${count(all)} = ${rupees(rate)}` },
        { title: `Charge to ${name}`, text: `${count(products[at] as number)} × ${rupees(rate)} = ${rupees(own)}` },
      ],
      explanation: `${name} took ${count(products[at] as number)} of the ${count(all)} horse power hours, so it bears ${rupees(own)}.`,
      answer: own,
      errors: [
        err(by(hp), 'Shared on horse power alone.', 'A large motor that stands idle takes no power, so hours count too.', true),
        err(by(hours), 'Shared on hours alone.', 'An hour of a large motor costs more than an hour of a small one.'),
        err(cost / 3, 'Shared the cost equally.', 'The departments did not use the same power.'),
        err(by(hp.map((h, i) => h + (hours[i] as number))), 'Added horse power and hours instead of multiplying them.', 'Power used is the size of the motor times the hours it runs.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0], Number((r[1] ?? '').replace(/,/g, '')) * Number((r[2] ?? '').replace(/,/g, ''))] as const);
    const name = /charge to (.+)\?/.exec(q.prompt.text)?.[1];
    return ((amounts(q)[0] ?? NaN) * (rows.find((r) => r[0] === name)?.[1] ?? NaN)) / rows.reduce((a, r) => a + r[1], 0);
  },
});

const primaryTotal = figureTemplate({
  id: 'C11.primary-total-of-a-department',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.shuffle(MAKING).slice(0, 2).sort() as [string, string];
    const s = rng.pick(['Stores', 'Repairs', 'Canteen']);
    const names = [a, b, s];
    const area = [rng.step(300, 600, 50), rng.step(200, 500, 50), rng.step(50, 200, 50)];
    const staff = [rng.step(20, 60, 5), rng.step(20, 60, 5), rng.step(5, 15, 5)];
    const plant = [rng.int(8, 20), rng.int(4, 12), rng.int(1, 3)];
    const add = (xs: number[]) => xs.reduce((x, y) => x + y, 0);
    const rent = add(area) * rng.step(20, 60, 10);
    const welfare = add(staff) * rng.step(100, 300, 50);
    const depreciation = add(plant) * rng.step(500, 1500, 250);
    const own = [rng.step(12_000, 30_000, 500), rng.step(9000, 25_000, 500), rng.step(5000, 12_000, 500)];
    const at = rng.int(0, 1);
    const share = (cost: number, xs: number[]) => (cost * (xs[at] as number)) / add(xs);
    const [r1, w1, d1] = [share(rent, area), share(welfare, staff), share(depreciation, plant)];
    const right = (own[at] as number) + r1 + w1 + d1;
    const makers = (xs: number[]) => xs.slice(0, 2);
    return {
      text: `${pickFirm(rng)} has two production departments and one service department. For ${pickMonth(rng)} rent was ${rupees(rent)}, staff welfare ${rupees(welfare)} and depreciation of machines ${rupees(depreciation)}. Use the table to find the total overhead of ${names[at]} after primary distribution.`,
      tables: [
        table(['Particulars', ...names], [
          ['Overheads allocated', ...own.map((x) => rupees(x))],
          ['Floor area (sq. m)', ...area.map((x) => count(x))],
          ['Number of employees', ...staff.map((x) => count(x))],
          ['Value of machines (₹ lakh)', ...plant.map((x) => count(x))],
        ]),
      ],
      conventions: ['Rent is shared on floor area, welfare on employees, and depreciation on the value of machines.'],
      hints: ['The service department takes its share in this stage too.'],
      working: [
        { title: 'Rent', text: `${rupees(rent)} × ${count(area[at] as number)} ÷ ${count(add(area))} = ${rupees(r1)}` },
        { title: 'Welfare', text: `${rupees(welfare)} × ${count(staff[at] as number)} ÷ ${count(add(staff))} = ${rupees(w1)}` },
        { title: 'Depreciation', text: `${rupees(depreciation)} × ${count(plant[at] as number)} ÷ ${count(add(plant))} = ${rupees(d1)}` },
        { title: 'Total', text: `${rupees(own[at] as number)} + ${rupees(r1)} + ${rupees(w1)} + ${rupees(d1)} = ${rupees(right)}` },
      ],
      explanation: `The overheads allocated to ${names[at]} and its shares of the three costs come to ${rupees(right)}.`,
      answer: right,
      errors: [
        err((own[at] as number) + share(rent, makers(area)) + share(welfare, makers(staff)) + share(depreciation, makers(plant)), 'Shared the costs between the production departments only.', 'In primary distribution the service department bears its share as well.', true),
        err(r1 + w1 + d1, 'Left out the overheads allocated.', 'A department bears its own overheads whole, besides its share of common costs.'),
        err((own[at] as number) + share(rent + welfare + depreciation, area), 'Shared all three costs on floor area.', 'Each cost has its own basis: space, people or machines.'),
        err((own[at] as number) + share(rent, staff) + share(welfare, area) + d1, 'Exchanged the bases of rent and welfare.', 'Rent follows space, and welfare follows people.'),
        err((own[at] as number) + r1 + w1 + depreciation / 3, 'Shared the depreciation equally.', 'Departments with dearer machines bear more depreciation.'),
      ],
    };
  },
  check: (q) => {
    const [rent = NaN, welfare = NaN, depreciation = NaN] = amounts(q);
    const col = (q.prompt.tables?.[0]?.head ?? []).findIndex((h) => q.prompt.text.includes(`overhead of ${h} after`));
    const part = (label: string) => val(q, label, col) / (val(q, label, 1) + val(q, label, 2) + val(q, label, 3));
    return val(q, 'Overheads allocated', col) + rent * part('Floor area (sq. m)') + welfare * part('Number of employees') + depreciation * part('Value of machines (₹ lakh)');
  },
});

// ---------------------------------------------------------------- c6: the direct and the step method

const directShare = figureTemplate({
  id: 'C11.direct-method-share',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [p, r] = rng.shuffle(MAKING).slice(0, 2) as [string, string];
    const [s, t] = rng.pick(PAIRS);
    const [x, y, z] = rng.pick([[50, 30, 20], [45, 45, 10], [30, 50, 20], [40, 40, 20], [60, 30, 10], [50, 25, 25], [35, 40, 25], [48, 32, 20]]) as [number, number, number];
    const cost = (x + y) * rng.step(200, 900, 20);
    const right = directDistribution({ [p]: 0, [r]: 0 }, [{ name: s, cost, gives: { [p]: x, [r]: y, [t]: z } }])[p] as number;
    return {
      text: `The ${s} department of ${pickFirm(rng)} cost ${rupees(cost)} in ${pickMonth(rng)}. It gives ${x}% of its service to ${p}, ${y}% to ${r} and ${z}% to the ${t} department, which is also a service department. By the direct method, how much of the cost goes to ${p}?`,
      hints: ['Which departments receive a charge under this method?'],
      working: [
        { title: 'Departments that count', text: `${p} ${x} and ${r} ${y}: ${x + y} parts` },
        { title: `Share of ${p}`, text: `${rupees(cost)} × ${x} ÷ ${x + y} = ${rupees(right)}` },
      ],
      explanation: `The direct method ignores the service to ${t}. The whole ${rupees(cost)} goes to the two production departments in the ratio ${x} : ${y}.`,
      answer: right,
      errors: [
        err((cost * x) / 100, `Took ${x}% of the whole cost.`, `That would leave ${z}% with nobody, because ${t} is charged nothing under this method.`, true),
        err((cost * y) / (x + y), `Gave the share of ${r}.`, 'The question asks for the other production department.'),
        err(cost / 2, 'Shared the cost equally.', 'The departments do not use the service equally.'),
        err((cost * (x + z)) / 100, `Added the share of ${t} to that of ${p}.`, 'The part of the other service department is spread over both production departments.'),
        err((cost * x) / (x + z), `Left out ${r} instead of ${t}.`, 'It is the service department that is ignored.'),
      ],
    };
  },
  check: (q) => {
    const [x = NaN, y = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * x) / (x + y);
  },
});

const stepSecond = figureTemplate({
  id: 'C11.step-method-second-department',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, r] = rng.shuffle(MAKING).slice(0, 2) as [string, string];
    const [a, b, c, self] = [rng.step(30, 80, 10), rng.step(20, 60, 10), rng.step(10, 30, 5), rng.step(5, 15, 5)];
    const each = rng.step(60, 240, 20);
    const canteen = (a + b + c) * each;
    const repairs = rng.step(12_000, 40_000, 1000);
    const out = stepDistribution({ [p]: 0, [r]: 0 }, [
      { name: 'Canteen', cost: canteen, gives: { [p]: a, [r]: b, Repairs: c } },
      { name: 'Repairs', cost: repairs, gives: { [p]: 1, [r]: 1 } },
    ]);
    const right = out.shared.Repairs as number;
    const withSelf = repairs + (canteen * c) / (a + b + c + self);
    return {
      text: `${pickFirm(rng)} uses the step method. The Canteen, which cost ${rupees(canteen)}, is closed first, on the number of employees. The Repairs department had overheads of its own of ${rupees(repairs)} and is closed next. The numbers of employees are in the table. What amount of Repairs is shared among the production departments?`,
      tables: [table(['Department', 'Employees'], [[p, count(a)], [r, count(b)], ['Repairs', count(c)], ['Canteen', count(self)]])],
      conventions: ['A department is not charged with its own service.'],
      hints: ['Repairs first takes its share of the Canteen.'],
      working: [
        { title: 'Employees served by the Canteen', text: `${count(a)} + ${count(b)} + ${count(c)} = ${count(a + b + c)}` },
        { title: 'Canteen cost taken by Repairs', text: `${rupees(canteen)} × ${count(c)} ÷ ${count(a + b + c)} = ${rupees(c * each)}` },
        { title: 'Repairs to be shared', text: `${rupees(repairs)} + ${rupees(c * each)} = ${rupees(right)}` },
      ],
      explanation: `Repairs shares out its own ${rupees(repairs)} and the ${rupees(c * each)} it received from the Canteen: ${rupees(right)}.`,
      answer: right,
      errors: [
        err(repairs, 'Left out the charge from the Canteen.', 'The Canteen is closed first, and Repairs is one of the departments it serves.', true),
        err(withSelf, 'Counted the Canteen’s own employees among those served.', 'A department is not charged with its own service.'),
        err(repairs - c * each, 'Took the Canteen charge off.', 'A charge received raises the cost to be shared.'),
        err(repairs + canteen, 'Added the whole cost of the Canteen.', 'Repairs takes only the share for its own employees.'),
        err(repairs + canteen / 3, 'Shared the Canteen equally among the three departments.', 'The basis stated is the number of employees.'),
      ],
    };
  },
  check: (q) => {
    const [canteen = NaN, repairs = NaN] = amounts(q);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[0] !== 'Canteen');
    const all = rows.reduce((s, r) => s + Number(r[1]), 0);
    return repairs + (canteen * val(q, 'Repairs')) / all;
  },
});

/** Two production and two service departments, their overheads and the percentages of service. */
interface TwoByTwo {
  names: [string, string, string, string];
  primary: [number, number, number, number];
  first: [number, number, number];
  second: [number, number, number];
  s: ServiceDept;
  t: ServiceDept;
  /** The full costs of the two service departments. */
  full: [number, number];
}

/** Figures for which the full cost of each service department and every share are whole rupees. */
function twoByTwo(rng: Rng): TwoByTwo {
  const [p, r] = rng.shuffle(MAKING).slice(0, 2).sort() as [string, string];
  const [s, t] = rng.pick(PAIRS);
  const first = rng.pick([[50, 30, 20], [60, 30, 10], [40, 40, 20], [30, 50, 20], [40, 50, 10], [55, 20, 25]]) as [number, number, number];
  const second = rng.pick([[50, 40, 10], [30, 50, 20], [45, 45, 10], [60, 20, 20], [35, 40, 25]]) as [number, number, number];
  const x = 1000 * rng.int(16, 48);
  const y = 1000 * rng.int(12, 36);
  const primary: [number, number, number, number] = [rng.step(60_000, 1_20_000, 500), rng.step(45_000, 95_000, 500), x - (y * second[2]) / 100, y - (x * first[2]) / 100];
  const dept = (name: string, cost: number, [a, b, c]: [number, number, number], other: string): ServiceDept => ({ name, cost, gives: { [p]: a, [r]: b, [other]: c } });
  const [S, T] = [dept(s, primary[2], first, t), dept(t, primary[3], second, s)];
  return { names: [p, r, s, t], primary, first, second, s: S, t: T, full: reciprocalTotals(S, T).map((n) => Math.round(n)) as [number, number] };
}
const usable = (c: TwoByTwo) => c.primary[2] >= 5000 && c.primary[3] >= 5000;

const sharesTable = (c: TwoByTwo): Table =>
  table(['Particulars', ...c.names], [
    ['Overheads after primary distribution', ...c.primary.map((x) => rupees(x))],
    [`Service of ${c.names[2]}`, `${c.first[0]}%`, `${c.first[1]}%`, '—', `${c.first[2]}%`],
    [`Service of ${c.names[3]}`, `${c.second[0]}%`, `${c.second[1]}%`, `${c.second[2]}%`, '—'],
  ]);

/** The printed table again, as numbers: primary costs, and the two rows of percentages (a dash is nil). */
function readShares(q: McqQuestion) {
  const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => (c === '—' ? 0 : Number(c.replace(/[₹, %]/g, '')))));
  const [primary = [], one = [], two = []] = rows;
  // Start from the primary costs and send service round until nothing moves: a route apart from algebra.
  let [s, t] = [primary[2] as number, primary[3] as number];
  for (let i = 0; i < 60; i++) [s, t] = [(primary[2] as number) + (t * (two[2] as number)) / 100, (primary[3] as number) + (s * (one[3] as number)) / 100];
  return { primary, one, two, full: [s, t] as [number, number], names: (q.prompt.tables?.[0]?.head ?? []).slice(1) };
}

const stepTotal = figureTemplate({
  id: 'C11.step-method-production-total',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = twoByTwo(rng);
    if (!usable(c)) return null;
    const at = rng.int(0, 1);
    const [p, r, s, t] = c.names;
    const name = c.names[at] as string;
    const [f, g] = [c.first[at] as number, c.second[at] as number];
    const pool = c.second[0] + c.second[1];
    const passed = (c.primary[2] * c.first[2]) / 100;
    const out = stepDistribution({ [p]: c.primary[0], [r]: c.primary[1] }, [c.s, c.t]);
    const right = out.production[name] as number;
    if (Math.abs(right - Math.round(right)) > 1e-6) return null;
    const own = c.primary[at] as number;
    const fromS = (c.primary[2] * f) / 100;
    const direct = directDistribution({ [p]: c.primary[0], [r]: c.primary[1] }, [c.s, c.t])[name] as number;
    return {
      text: `${pickFirm(rng)} passes on its service costs by the step method, closing ${s} first and ${t} next. What is the total overhead of ${name} after secondary distribution?`,
      tables: [sharesTable(c)],
      conventions: ['A department that has been closed receives no further charge.'],
      hints: [`How much has ${t} to share once ${s} is closed?`, `Which departments can ${t} still charge?`],
      working: [
        { title: `From ${s}`, text: `${rupees(c.primary[2])} × ${f}% = ${rupees(fromS)}` },
        { title: `${t} to be shared`, text: `${rupees(c.primary[3])} + ${rupees(passed)} = ${rupees(c.primary[3] + passed)}` },
        { title: `From ${t}`, text: `${rupees(c.primary[3] + passed)} × ${g} ÷ ${pool} = ${rupees(((c.primary[3] + passed) * g) / pool)}` },
        { title: `Total of ${name}`, text: `${rupees(own)} + ${rupees(fromS)} + ${rupees(((c.primary[3] + passed) * g) / pool)} = ${rupees(right)}` },
      ],
      explanation: `${name} takes ${f}% of ${s}, and then ${g} of the ${pool} parts of ${t}, which by then holds its share of ${s}. The total is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(own + fromS + ((c.primary[3] + passed) * g) / 100, `Took ${g}% of ${t}, leaving a part with nobody.`, `${s} is already closed, so ${t} goes wholly to the two production departments.`, true),
        err(direct, 'Used the direct method.', `The step method also charges ${t} with its share of ${s}.`),
        err(own + fromS + (c.primary[3] * g) / pool, `Forgot what ${t} received from ${s}.`, `${t} shares out its own cost and the charge it received.`),
        err(right - own, 'Left out the overheads the department already had.', 'The service charges are added to the primary total.'),
        err(own + fromS + ((c.primary[3] + c.primary[2]) * g) / pool, `Passed the whole cost of ${s} on to ${t}.`, `${t} takes only ${c.first[2]}% of ${s}; the rest goes to production.`),
        err(own + (c.primary[2] * f) / (c.first[0] + c.first[1]) + ((c.primary[3] + passed) * g) / pool, `Shared ${s} among the production departments only, and still charged ${t}.`, `The part that goes to ${t} would be charged twice.`),
        err(own + (c.full[0] * f + c.full[1] * g) / 100, 'Used simultaneous equations.', 'That method lets the closed department be charged again. The question names the step method.'),
      ],
    };
  },
  check: (q) => {
    const { primary, one, two, names } = readShares(q);
    const at = names.findIndex((x) => q.prompt.text.includes(`overhead of ${x} after`));
    const t = (primary[3] as number) + ((primary[2] as number) * (one[3] as number)) / 100;
    return (primary[at] as number) + ((primary[2] as number) * (one[at] as number)) / 100 + (t * (two[at] as number)) / ((two[0] as number) + (two[1] as number));
  },
});

// ---------------------------------------------------------------- c7: departments that serve each other

const fullCost = figureTemplate({
  id: 'C11.full-cost-by-equations',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = twoByTwo(rng);
    if (!usable(c)) return null;
    const [, , s, t] = c.names;
    const [a, b] = [c.second[2], c.first[2]];
    const [x, y] = c.full;
    const [own, other] = [c.primary[2], c.primary[3]];
    const once = own + (a * other) / 100;
    return {
      text: `At ${pickFirm(rng)} the ${s} department has overheads of ${rupees(own)} and the ${t} department ${rupees(other)}. ${s} gives ${b}% of its service to ${t}, and ${t} gives ${a}% of its service to ${s}. By simultaneous equations, what is the full cost of ${s} that is to be shared out?`,
      hints: [`Let s be the full cost of ${s} and t that of ${t}, and write one statement for each.`],
      working: [
        { title: 'Equations', text: `s = ${count(own)} + ${a / 100}t and t = ${count(other)} + ${b / 100}s` },
        { title: 'Put t into the first', text: `s = ${count(own)} + ${count((a * other) / 100)} + ${Number(toDecimals((a * b) / 10_000, 4))}s` },
        { title: 'Solve', text: `${Number(toDecimals(1 - (a * b) / 10_000, 4))}s = ${count(once)}, so s = ${rupees(x)}` },
      ],
      explanation: `The full cost of ${s} is ${rupees(x)}: its own ${rupees(own)} and ${a}% of the full cost of ${t}, which is ${rupees(y)}.`,
      answer: x,
      errors: [
        err(once, `Added ${a}% of the own cost of ${t} only.`, `${t} also passes on what it received from ${s}. The percentage applies to its full cost.`, true),
        err(y, `Gave the full cost of ${t}.`, `The question asks for ${s}.`),
        err(own + (b * other) / 100, 'Exchanged the two percentages.', `${s} is charged with what ${t} gives to it.`),
        err(own + other, 'Added the two costs.', `${s} takes only a part of ${t}.`),
        err(once / (1 - a / 100), 'Divided by the wrong share.', 'The part that comes back is the product of the two percentages.'),
      ],
    };
  },
  check: (q) => {
    const [own = NaN, other = NaN] = amounts(q);
    const [b = NaN, a = NaN] = percents(q);
    let s = own;
    for (let i = 0; i < 60; i++) s = own + (a / 100) * (other + (b / 100) * s);
    return s;
  },
});

const productionTotal = figureTemplate({
  id: 'C11.production-total-by-equations',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = twoByTwo(rng);
    if (!usable(c)) return null;
    const at = rng.int(0, 1);
    const [p, r, s, t] = c.names;
    const name = c.names[at] as string;
    const [f, g] = [c.first[at] as number, c.second[at] as number];
    const [x, y] = c.full;
    const own = c.primary[at] as number;
    const production = { [p]: c.primary[0], [r]: c.primary[1] };
    const right = Math.round(reciprocalDistribution(production, c.s, c.t)[name] as number);
    return {
      text: `${pickFirm(rng)} has two service departments that serve each other. Find the total overhead of ${name} after secondary distribution, using simultaneous equations.`,
      tables: [sharesTable(c)],
      hints: ['Find the full cost of each service department first.', 'Then apply the printed percentages to the full costs.'],
      working: [
        { title: 'Equations', text: `s = ${count(c.primary[2])} + ${c.second[2] / 100}t and t = ${count(c.primary[3])} + ${c.first[2] / 100}s` },
        { title: 'Full costs', text: `${s} ${rupees(x)}, ${t} ${rupees(y)}` },
        { title: `Total of ${name}`, text: `${rupees(own)} + ${f}% of ${rupees(x)} + ${g}% of ${rupees(y)} = ${rupees(right)}` },
      ],
      explanation: `${name} bears ${f}% of the full cost of ${s} and ${g}% of the full cost of ${t}: ${rupees(right)} in all.`,
      answer: right,
      errors: [
        err(own + (c.primary[2] * f + c.primary[3] * g) / 100, 'Applied the percentages to the primary costs.', 'Part of the service cost would then reach no production department.', true),
        err(directDistribution(production, [c.s, c.t])[name] as number, 'Used the direct method.', 'It ignores the service that the two departments give each other.'),
        err(own + (y * f + x * g) / 100, 'Applied each percentage to the other department’s cost.', `${f}% belongs to ${s} and ${g}% to ${t}.`),
        err(right - own, 'Left out the overheads the department already had.', 'The service charges are added to the primary total.'),
        err(own + (x * f) / (c.first[0] + c.first[1]) + (y * g) / (c.second[0] + c.second[1]), 'Shared the full costs between the production departments only.', 'The full costs already hold the charges between the service departments, so the printed percentages apply.'),
        err(own + x * (f / 100) + ((y + c.primary[3]) * g) / 100, `Added the own cost of ${t} to its full cost.`, 'The full cost already includes it.'),
        err(own + (x * f + (c.primary[3] as number) * g) / 100, `Used the full cost of ${s} but the primary cost of ${t}.`, 'Both departments receive service, so both full costs are needed.'),
      ],
    };
  },
  check: (q) => {
    const { primary, one, two, full, names } = readShares(q);
    const at = names.findIndex((x) => q.prompt.text.includes(`overhead of ${x} after`));
    return (primary[at] as number) + (full[0] * (one[at] as number) + full[1] * (two[at] as number)) / 100;
  },
});

const sentBack = figureTemplate({
  id: 'C11.amount-that-comes-back',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [s, t] = rng.pick(PAIRS);
    const [b, a] = [rng.pick([10, 20, 25, 30]), rng.pick([10, 15, 20, 25])];
    const own = rng.step(12_000, 48_000, 2000);
    const other = rng.step(9000, 36_000, 1000);
    const passed = (own * b) / 100;
    const right = ((other + passed) * a) / 100;
    return {
      text: `Under repeated distribution, ${s} with ${rupees(own)} is closed first and ${t} with ${rupees(other)} next. ${s} gives ${b}% of its service to ${t}, and ${t} gives ${a}% of its service to ${s}. After ${t} has been closed for the first time, what balance stands against ${s}?`,
      hints: [`What does ${t} hold when its turn comes?`],
      working: [
        { title: `${s} is closed`, text: `${b}% of ${rupees(own)} = ${rupees(passed)} goes to ${t}` },
        { title: `${t} then holds`, text: `${rupees(other)} + ${rupees(passed)} = ${rupees(other + passed)}` },
        { title: `Back to ${s}`, text: `${a}% of ${rupees(other + passed)} = ${rupees(right)}` },
      ],
      explanation: `${t} shares out ${rupees(other + passed)}, of which ${a}%, ${rupees(right)}, comes back to ${s}. This is shared in the next round.`,
      answer: right,
      errors: [
        err((other * a) / 100, `Took ${a}% of the own cost of ${t}.`, `${t} has also received ${rupees(passed)} from ${s} by then.`, true),
        err(passed, `Gave what ${s} passed to ${t}.`, `The question asks for what comes back to ${s}.`),
        err(((other + passed) * b) / 100, 'Exchanged the two percentages.', `${t} gives ${a}% to ${s}.`),
        err((passed * a) / 100, `Took ${a}% only of what ${t} had received.`, `The own cost of ${t} is shared out as well.`),
        err(((other + own) * a) / 100, `Added the whole cost of ${s} to ${t}.`, `Only ${b}% of it went there.`),
      ],
    };
  },
  check: (q) => {
    const [own = NaN, other = NaN] = amounts(q);
    const [b = NaN, a = NaN] = percents(q);
    return (a / 100) * other + (((a * b) / 100) * own) / 100;
  },
});

const ownCost = figureTemplate({
  id: 'C11.own-cost-from-full-cost',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = twoByTwo(rng);
    if (!usable(c)) return null;
    const [, , s, t] = c.names;
    const [a, b] = [c.second[2], c.first[2]];
    const [x, y] = c.full;
    const other = c.primary[3];
    return {
      text: `Simultaneous equations gave ${rupees(x)} as the full cost of the ${s} department of ${pickFirm(rng)}. The ${t} department had overheads of its own of ${rupees(other)}. ${s} gives ${b}% of its service to ${t}, and ${t} gives ${a}% of its service to ${s}. What were the overheads of ${s} before any service cost was passed on?`,
      hints: [`Find the full cost of ${t} first.`, `The full cost of ${s} is its own cost with ${a}% of that.`],
      working: [
        { title: `Full cost of ${t}`, text: `${rupees(other)} + ${b}% of ${rupees(x)} = ${rupees(y)}` },
        { title: `Taken by ${s}`, text: `${a}% of ${rupees(y)} = ${rupees((a * y) / 100)}` },
        { title: `Own cost of ${s}`, text: `${rupees(x)} − ${rupees((a * y) / 100)} = ${rupees(c.primary[2])}` },
      ],
      explanation: `Of the full cost, ${rupees((a * y) / 100)} came from ${t}. The rest, ${rupees(c.primary[2])}, was the own cost of ${s}.`,
      answer: c.primary[2],
      errors: [
        err(x - (a * other) / 100, `Took ${a}% of the own cost of ${t}.`, `The charge from ${t} is a share of its full cost, ${rupees(y)}.`, true),
        err(x - (b * x) / 100, `Took off what ${s} gives to ${t}.`, `What is needed is what ${s} received.`),
        err(x + (a * y) / 100, `Added the charge from ${t}.`, 'The full cost already includes that charge.'),
        err(x - (b * y) / 100, 'Exchanged the two percentages.', `${t} gives ${a}% to ${s}.`),
      ],
    };
  },
  check: (q) => {
    const [x = NaN, other = NaN] = amounts(q);
    const [b = NaN, a = NaN] = percents(q);
    return x * (1 - (a * b) / 10_000) - (a * other) / 100;
  },
});


export const figureTemplates: Template[] = [directTotal, knowHow, basisUsed, powerShare, primaryTotal, directShare, stepSecond, stepTotal, fullCost, productionTotal, sentBack, ownCost].map((t) => twoMarks(t));
