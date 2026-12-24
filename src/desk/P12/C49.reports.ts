/** C49.d1 and C49.d2: the foreman's report and the report to the works manager; a statement by branch that judges manager and branch. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { exact, grab, search, statement, sum, type Row } from './C30.kit';
import { agrees, clean, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C49');
type Three = [number, number, number];
const side = (x: number) => (x > 0 ? 'favourable' : 'adverse');
const said = (x: number) => `${inr(Math.abs(x))} ${side(x)}`;

// ---------------------------------------------------------------- d1

const SHOPS = [
  ['Moulding shop', 'Painting shop', 'Packing shop'],
  ['Cutting shop', 'Sewing shop', 'Pressing shop'],
  ['Mixing shop', 'Baking shop', 'Wrapping shop'],
  ['Machine shop', 'Welding shop', 'Assembly shop'],
] as const;
const LINES = ['Material', 'Wages of operators', 'Power and stores'] as const;

function buildReports(rng: Rng): DeskSheet | null {
  const names = rng.pick(SHOPS);
  const c = search(2000, () => {
    const plan = 1000 * rng.int(5, 12);
    const made = (plan * (100 + rng.pick([-20, -15, -10, 10, 15, 20]))) / 100;
    const rates: Three = [rng.int(15, 40), rng.int(10, 24), rng.int(4, 10)];
    const repairs = 1000 * rng.int(12, 40);
    const pay = 1000 * rng.int(35, 60);
    const rent = 1000 * rng.int(20, 70);
    const more = 100 * rng.int(8, 45);
    const budget = [...rates.map((x) => x * plan), repairs];
    const allow = [...rates.map((x) => x * made), repairs];
    const actual = allow.map((a, i) => a + 100 * rng.int(i === 3 ? -80 : -110, i === 3 ? 20 : 130));
    const gaps = allow.map((a, i) => a - (actual[i] as number));
    const others = [0, 1, 2].map(() => ({ allow: 1000 * rng.int(90, 420), gap: 100 * rng.int(-160, 90) }));
    const own = sum(gaps);
    const total = own + sum(others.map((o) => o.gap));
    if (gaps.some((g) => Math.abs(g) < 500) || Math.abs(own) < 1000 || Math.abs(total) < 2000 || others.some((o) => Math.abs(o.gap) < 1000) || !clean(made)) return null;
    // One section, and one line of the shop, must stand out as the first place to look.
    const low = [own, ...others.map((o) => o.gap)].sort((a, b) => a - b) as [number, number, number, number];
    const line = [...gaps].sort((a, b) => a - b) as [number, number, number, number];
    if (low[0] > -3000 || low[1] - low[0] < 1500 || line[0] > -1000 || line[1] - line[0] < 500 || Math.abs(sum(budget) - sum(actual)) < 1000) return null;
    return { plan, made, repairs, pay, rent, more, budget, allow, actual, gaps, others, own, total };
  });
  if (c === null) return null;
  const { plan, made, repairs, pay, rent, budget, allow, actual, gaps, others, own, total } = c;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const spent = sum(actual);
  const allowed = sum(allow);
  const lines = [...LINES, 'Repairs ordered by the foreman'];
  const rest = [
    { name: names[1], ...others[0]! },
    { name: names[2], ...others[1]! },
    { name: 'Works office', ...others[2]! },
  ];
  const allAllowed = allowed + sum(others.map((o) => o.allow));
  const all = [{ name: names[0] as string, gap: own }, ...rest];
  const worst = all.reduce((a, b) => (b.gap < a.gap ? b : a));
  const lineOver = gaps.reduce((a, g, i) => (g < (gaps[a] as number) ? i : a), 0);
  const raw = sum(budget) - spent;

  return {
    prompt: {
      text: `The ${names[0].toLowerCase()} of ${firm} was to handle ${num(plan)} units in ${month} and in fact handled ${num(made)}. The foreman controls the use of material, the hours of operators, power, stores and repairs. Head office decides on the other two costs.\n\n(a) Prepare the report to the foreman, with a budget flexed to the actual output.\n(b) Prepare the report to the works manager, who is in charge of all the shops and of the works office.\n(c) Why would a comparison with the original budget mislead? What should the works manager look at first?`,
      tables: [
        {
          caption: names[0],
          head: ['Cost', `Budget for ${num(plan)} units`, 'Actual'],
          rows: [
            ...LINES.map((l, i) => [`${l} (variable)`, inr(budget[i] as number), inr(actual[i] as number)]),
            ['Repairs ordered by the foreman (fixed)', inr(repairs), inr(actual[3] as number)],
            ['Salary of the foreman (fixed)', inr(pay), inr(pay)],
            ['Share of factory rent (fixed)', inr(rent), inr(rent + c.more)],
          ],
        },
        { caption: 'Controllable cost of the other sections', head: ['Section', 'Flexed budget', 'Actual'], rows: rest.map((o) => [o.name, inr(o.allow), inr(o.allow - o.gap)]) },
      ],
    },
    conventions: ['Variable cost moves in proportion to output.', 'Both reports are to show controllable costs only.'],
    checkpoints: [
      exact('allowed', `Controllable cost allowed to the ${names[0].toLowerCase()}`, allowed, 'Flex the three variable lines to the actual output, and leave the repairs as they are.'),
      exact('spent', `Actual controllable cost of the ${names[0].toLowerCase()}`, spent, 'Four lines only: leave out salary and rent.'),
      exact('own', 'Variance of the foreman, as an amount', Math.abs(own), 'The difference between the allowance and the actual controllable cost.', (o) => Math.abs((o.allowed ?? 0) - (o.spent ?? 0))),
      exact('works', 'Total allowance in the report to the works manager', allAllowed, 'The total of the foreman is one line; add the other sections.', (o) => (o.allowed ?? 0) + sum(others.map((x) => x.allow))),
      exact('total', 'Total variance of the works manager, as an amount', Math.abs(total), 'Total allowance against total actual cost of the four sections.', (o) => Math.abs((o.works ?? 0) - (o.spent ?? 0) - sum(others.map((x) => x.allow - x.gap)))),
    ],
    answer: [
      {
        text: `**(a) Report to the foreman, ${month}**\nVariable lines are multiplied by ${num(made)} ÷ ${num(plan)}. A variance in brackets is adverse.`,
        tables: [
          statement(`${names[0]}: controllable costs`, ['Allowance (₹)', 'Actual (₹)', 'Variance (₹)'], [
            ...lines.map((l, i): Row => [l, allow[i] as number, actual[i] as number, gaps[i] as number]),
            ['**Total**', allowed, spent, own],
          ]),
        ],
      },
      {
        text: `**(b) Report to the works manager, ${month}**`,
        tables: [
          statement('Works: controllable costs', ['Allowance (₹)', 'Actual (₹)', 'Variance (₹)'], [
            [names[0], allowed, spent, own],
            ...rest.map((o): Row => [o.name, o.allow, o.allow - o.gap, o.gap]),
            ['**Total**', allAllowed, allAllowed - total, total],
          ]),
        ],
      },
      {
        text: [
          '**(c) Comments**',
          `1. The original budget allows ${inr(sum(budget))} of controllable cost for ${num(plan)} units. Against it the shop would show ${said(raw)}. That figure mixes the change in output, which the plan of the works decides, with the way the shop was run. The shop handled ${made > plan ? 'more' : 'fewer'} units than planned, so the original budget allows too ${made > plan ? 'little' : 'much'}. For ${num(made)} units the true figure is ${said(own)}.`,
          `2. In the works as a whole, the largest adverse variance is that of the ${worst.name.toLowerCase()}, ${inr(-worst.gap)}. The works manager should ask there first.`,
          `3. Inside the ${names[0].toLowerCase()}, the line to look at is ${(lines[lineOver] as string).toLowerCase()}, ${inr(-(gaps[lineOver] as number))} over its allowance.${(gaps[3] as number) > 0 ? ' Repairs cost less than allowed. The foreman should be asked whether any were put off.' : ''}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Variable lines flexed to ${num(made)} units, and repairs left at ${inr(repairs)}`),
      step(1, 'Salary of the foreman and rent left out'),
      step(1, `Report to the foreman with a variance for each line and ${said(own)} in total`),
      step(1, 'The total of the foreman carried as one line into the report to the works manager'),
      step(1, `Works office included; total variance ${said(total)}`),
      step(1, `Original budget misleads: it is for another output and allows too ${made > plan ? 'little' : 'much'}`),
      step(1, `First place to look: ${worst.name.toLowerCase()}, ${inr(-worst.gap)} adverse`),
    ],
    watch: [
      'Repairs are fixed but controllable. They stay in the report, and they are **not** flexed.',
      'Carry only the total to the next level. The works manager does not need every line.',
      'State beside each variance whether it is adverse or favourable.',
    ],
  };
}

function verifyReports(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const ratio = grab(s, /in fact handled ([\d,]+)/) / grab(s, /to handle ([\d,]+) units/);
  const allowed = sum(LINES.map((l) => f(`${l} (variable)`, 1) * ratio)) + f('Repairs ordered by the foreman (fixed)', 1);
  const spent = sum(LINES.map((l) => f(`${l} (variable)`, 2))) + f('Repairs ordered by the foreman (fixed)', 2);
  const other = s.prompt.tables?.[1]?.rows.map((r) => r[0] as string) ?? [];
  const works = allowed + sum(other.map((l) => f(l, 1)));
  const total = works - spent - sum(other.map((l) => f(l, 2)));
  return other.length === 3 && agrees(s, { allowed, spent, own: Math.abs(allowed - spent), works, total: Math.abs(total) });
}

// ---------------------------------------------------------------- d2

const TOWNS = ['Nashik', 'Madurai', 'Kochi', 'Indore', 'Ranchi', 'Mysuru', 'Surat', 'Cuttack', 'Guntur'] as const;

function buildBranches(rng: Rng): DeskSheet | null {
  const towns = rng.shuffle(TOWNS).slice(0, 3) as [string, string, string];
  const c = search(6000, () => {
    const sales: Three = [20_000 * rng.int(40, 75), 20_000 * rng.int(25, 50), 20_000 * rng.int(20, 45)];
    const v: Three = [rng.pick([60, 65, 70]), rng.pick([50, 55, 60]), rng.pick([60, 65, 70])];
    const local: Three = [1000 * rng.int(50, 110), 1000 * rng.int(40, 90), 1000 * rng.int(30, 80)];
    const set: Three = [1000 * rng.int(60, 140), 1000 * rng.int(30, 80), 1000 * rng.int(20, 60)];
    const share = rng.pick([8, 10, 12, 15]);
    const cb = sales.map((x, i) => (x * (100 - (v[i] as number))) / 100) as Three;
    const own = cb.map((x, i) => x - (local[i] as number)) as Three;
    const seg = own.map((x, i) => x - (set[i] as number)) as Three;
    const ho = sales.map((x) => (x * share) / 100) as Three;
    const net = seg.map((x, i) => x - (ho[i] as number)) as Three;
    const beat: Three = [-1000 * rng.int(8, 40), 1000 * rng.int(5, 14), 1000 * rng.int(20, 45)];
    const plan = own.map((x, i) => x - (beat[i] as number)) as Three;
    if (!clean(...cb, ...ho) || net[2] > -8000 || seg[2] < 15_000 || net[0] < 10_000 || net[1] < 10_000 || own[0] <= own[2] || own[0] <= own[1] || Math.min(...plan) < 30_000 || sum(net) - seg[2] < 15_000) return null;
    return { sales, v, local, set, share, cb, own, seg, ho, net, plan, beat };
  });
  if (c === null) return null;
  const { sales, v, local, set, share, cb, own, seg, ho, net, plan, beat } = c;
  const firm = pickFirm(rng);
  const [a, , z] = towns;
  const total = sum(net);
  const with4 = (xs: readonly number[]) => [...xs, sum(xs)];
  const variable = sales.map((x, i) => (x * (v[i] as number)) / 100);

  return {
    prompt: {
      text: `${firm} has branches in ${towns[0]}, ${towns[1]} and ${towns[2]}. Each branch manager decides on prices, purchases, staff and local advertising. Head office chose the buildings and pays for them. Head office cost, which is charged to the branches at ${share}% of sales, does not change with the number of branches.\n\n(a) Prepare a statement for the year that shows contribution, controllable contribution, segment margin and net profit.\n(b) Which manager did best against the budget? Explain why the comparison stops at controllable contribution.\n(c) A director wants to close ${z} because of its loss. What would the profit of the firm then be, if the costs of its building would end too?`,
      tables: [
        {
          head: ['Year', ...towns],
          rows: [
            ['Sales', ...sales.map((x) => inr(x))],
            ['Variable cost, % of sales', ...v.map((x) => `${x}%`)],
            ['Staff and local advertising', ...local.map((x) => inr(x))],
            ['Cost of the building', ...set.map((x) => inr(x))],
            ['Budgeted controllable contribution', ...plan.map((x) => inr(x))],
          ],
        },
      ],
    },
    conventions: ['Staff and local advertising are fixed for the year. Closing a branch would not change the sales of the others.'],
    checkpoints: [
      exact('own', `Controllable contribution of ${a}`, own[0], 'Sales less variable cost, less staff and local advertising.'),
      exact('segZ', `Segment margin of ${z}`, seg[2], 'Controllable contribution less the cost of the building.'),
      exact('lossZ', `Loss of ${z} after the head office share`, -net[2], 'Share of head office cost − segment margin.', (o) => (sales[2] * share) / 100 - (o.segZ ?? 0)),
      exact('total', 'Net profit of the firm', total, 'Add the three segment margins and take off the whole head office cost.'),
      exact('beat', 'Largest amount above budget', beat[2], 'Compare controllable contribution with its budget for each branch.'),
      exact('closed', `Profit of the firm without ${z}`, total - seg[2], 'The firm loses the segment margin. Head office cost goes on.', (o) => (o.total ?? 0) - (o.segZ ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Statement by branch**',
        tables: [
          statement('Results of the branches for the year', [...towns.map((t) => `${t} (₹)`), 'Total (₹)'], [
            ['Sales', ...with4(sales)],
            ['Less: Variable cost', ...with4(variable)],
            ['**Contribution**', ...with4(cb)],
            ['Less: Staff and local advertising', ...with4(local)],
            ['**Controllable contribution**', ...with4(own)],
            ['Less: Cost of the building', ...with4(set)],
            ['**Segment margin**', ...with4(seg)],
            [`Less: Head office cost, ${share}% of sales`, ...with4(ho)],
            ['**Net profit or (loss)**', ...with4(net)],
          ]),
        ],
      },
      {
        text: '**(b) The managers**',
        tables: [
          statement('Controllable contribution against budget', towns.map((t) => `${t} (₹)`), [
            ['Actual', ...own],
            ['Budget', ...plan],
            ['**Above or (below) budget**', ...beat],
          ]),
        ],
      },
      { text: `The manager of ${z} did best, ${inr(beat[2])} above budget, although the branch shows a loss. The manager of ${a} has the largest figure but fell ${inr(-beat[0])} short of the plan. The comparison stops at controllable contribution because head office chose the buildings, and because the share of its cost depends on a percentage that no branch manager can influence.` },
      { text: `**(c) Closing ${z}**\nNet profit now: ${inr(total)}. The firm would lose the segment margin of ${inr(seg[2])}, while head office cost of ${inr(sum(ho))} would go on. Profit without ${z}: ${inr(total)} − ${inr(seg[2])} = ${inr(total - seg[2])}. The branch should stay open unless there is a better use for its building or money.` },
    ],
    guide: [
      step(1, `Contribution of ${cb.map((x) => inr(x)).join(', ')}`),
      step(1, `Controllable contribution of ${own.map((x) => inr(x)).join(', ')}`),
      step(1, `Segment margins of ${seg.map((x) => inr(x)).join(', ')}`),
      step(1, `Net profit of the firm of ${inr(total)}, with a loss of ${inr(-net[2])} at ${z}`),
      step(1, `Best manager: ${z}, ${inr(beat[2])} above budget`),
      step(1, 'Explains that buildings and the head office share are not controllable by the managers'),
      step(1, `Profit without ${z} of ${inr(total - seg[2])}, with head office cost unchanged`),
    ],
    watch: [
      'The best manager need not run the most profitable branch. Compare each with **its own** budget.',
      'The loss of a branch after a share of common cost is not what the firm would save.',
      `If ${z} closed, its share of head office cost would fall on the other two branches.`,
    ],
  };
}

function verifyBranches(s: DeskSheet): boolean {
  const pct = (c: number) => Number((s.prompt.tables?.[0]?.rows[1]?.[c] ?? 'NaN').replace('%', ''));
  const f = (l: string, c: number) => figure(s, l, c);
  const cols = [1, 2, 3];
  const share = grab(s, /at (\d+)% of sales/);
  const own = cols.map((c) => f('Sales', c) * (1 - pct(c) / 100) - f('Staff and local advertising', c));
  const seg = own.map((x, i) => x - f('Cost of the building', i + 1));
  const ho = (sum(cols.map((c) => f('Sales', c))) * share) / 100;
  const beat = own.map((x, i) => x - f('Budgeted controllable contribution', i + 1));
  return Math.max(...beat) === beat[2] || Math.abs(Math.max(...beat) - (beat[2] as number)) < 1e-6
    ? agrees(s, {
        own: own[0] as number, segZ: seg[2] as number, lossZ: (f('Sales', 3) * share) / 100 - (seg[2] as number),
        total: sum(seg) - ho, beat: Math.max(...beat), closed: (seg[0] as number) + (seg[1] as number) - ho,
      })
    : false;
}

export const reportsUnit = unitOf(1, 'From the foreman’s report to the works manager’s', 'Flexed report of a shop, the report one level up, and comments', { build: buildReports, verify: verifyReports });
export const branchesUnit = unitOf(2, 'Three branches: judging manager and branch', 'Statement down to net profit, the best manager, and closing a branch', { build: buildBranches, verify: verifyBranches });
