/** F24.d1: three credit policies compared by what is left after bad debts and the cost of funds. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, noted, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const L = 1_00_000;
const NAMES = ['Present policy', 'Policy A', 'Policy B'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const base = rng.step(48, 96, 12);
  const ups = [0, rng.step(6, 18, 6), rng.step(18, 36, 6)] as const;
  if (ups[2] <= ups[1]) return null;
  const sales = ups.map((u) => (base + u) * L);
  const days = [30, rng.pick([40, 45]), rng.pick([60, 75])];
  const bad = [1, rng.pick([1.5, 2]), rng.pick([3, 4, 5])];
  const chase = [0, rng.step(20_000, 40_000, 10_000), rng.step(50_000, 90_000, 10_000)].map((x) => x + 30_000);
  const v = rng.pick([70, 75, 80]);
  const fixed = rng.step(6, 12, 1.5) * L;
  const k = rng.pick([15, 18, 20]);
  const x = sales.map((s, i) => {
    const variable = (s * v) / 100;
    const cost = variable + fixed;
    const invested = (cost * days[i]!) / 360;
    const losses = (s * bad[i]!) / 100;
    const funds = (invested * k) / 100;
    return { s, variable, contribution: s - variable, cost, invested, losses, chase: chase[i]!, funds, left: s - variable - losses - chase[i]! - funds };
  });
  const [p, a, b] = x as [(typeof x)[0], (typeof x)[0], (typeof x)[0]];
  if (!x.every((y) => clean(y.variable, y.invested, y.losses, y.funds, y.left))) return null;
  const order = [...x].sort((m, n) => n.left - m.left) as [typeof p, typeof p, typeof p];
  if (order[0].left - order[1].left < 10_000) return null;
  const best = x.indexOf(order[0]);
  const col = (f: (y: typeof p) => number) => x.map(f);
  const reason = [
    'Neither change pays. The extra contribution is smaller than the extra bad debts, collection cost and cost of funds.',
    'Policy B sells more, but what it adds over Policy A does not cover its extra bad debts, collection cost and cost of funds.',
    'Policy B has the highest bad debts and ties up the most money, yet its extra contribution more than pays for both.',
  ][best]!;

  return {
    prompt: {
      text: `${firm} sells on credit and is studying two new credit policies. Its variable cost is ${v}% of sales, and its fixed costs are ${inr(fixed)} a year under every policy. It wants a return of ${k}% a year before tax on the money invested in debtors. Prepare a statement that compares the three policies, and advise the company.`,
      tables: [{ head: ['Policy', 'Sales a year', 'Collection period', 'Bad debts, share of sales', 'Collection cost a year'], rows: NAMES.map((n, i) => [n, inr(sales[i]!), `${days[i]} days`, `${bad[i]}%`, inr(chase[i]!)]) }],
    },
    conventions: ['Take a year of 360 days. All sales are on credit.', 'The investment in debtors is measured at total cost: variable cost and fixed costs together. Leave bad debts and collection cost out of it.'],
    checkpoints: [
      rupeeCheck('invP', 'Money invested in debtors, present policy', p.invested, 'Total cost for the days of the collection period.'),
      rupeeCheck('invB', 'Money invested in debtors, Policy B', b.invested, 'All customers take the new period, old ones too.'),
      rupeeCheck('leftP', 'Left after all costs of credit, before fixed costs, present policy', p.left, 'Contribution less bad debts, collection cost and cost of funds.', (y) => p.contribution - p.losses - p.chase - ((y.invP ?? 0) * k) / 100),
      rupeeCheck('leftA', 'Left after all costs of credit, before fixed costs, Policy A', a.left, 'The same steps with the figures of Policy A.'),
      rupeeCheck('leftB', 'Left after all costs of credit, before fixed costs, Policy B', b.left, 'The higher rate of bad debts falls on all sales.', (y) => b.contribution - b.losses - b.chase - ((y.invB ?? 0) * k) / 100),
    ],
    answer: [
      {
        text: '',
        tables: [
          statement('Comparison of three credit policies (₹)', NAMES, [
            ['Sales', ...col((y) => y.s)], [`Less: Variable cost, ${v}%`, ...col((y) => y.variable)], ['**Contribution (A)**', ...col((y) => y.contribution)],
            ['Total cost of sales', ...col((y) => y.cost)], ['Investment in debtors', ...col((y) => y.invested)],
            ['Bad debts', ...col((y) => y.losses)], ['Collection cost', ...col((y) => y.chase)], [`Return on the investment at ${k}%`, ...col((y) => y.funds)], ['**Costs of credit (B)**', ...col((y) => y.losses + y.chase + y.funds)],
            ['**Left before fixed costs (A − B)**', ...col((y) => y.left)],
          ]),
        ],
      },
      { text: `**Working note.** Investment in debtors is total cost × days ÷ 360. For Policy B: (${inr(b.variable)} + ${inr(fixed)}) × ${days[2]} ÷ 360 = ${inr(b.invested)}.` },
      { text: `**Advice**\nThe best choice is ${best === 0 ? '**the present policy**' : `**${NAMES[best]}**`}, which leaves ${inr(order[0].left)}. That is ${inr(order[0].left - order[1].left)} more than the next best. ${reason}` },
    ],
    guide: [
      step(1, `Contribution under the three policies: ${inr(p.contribution)}, ${inr(a.contribution)} and ${inr(b.contribution)}`),
      step(1, 'Total cost of sales, with the fixed costs counted once under each policy'),
      step(1, `Investment in debtors, each for its own period: ${inr(p.invested)}, ${inr(a.invested)} and ${inr(b.invested)}`),
      step(1, 'Bad debts, each rate on all the sales of that policy'),
      step(1, `Return on the investment at ${k}% for a full year`),
      step(1, `What is left: ${inr(p.left)}, ${inr(a.left)} and ${inr(b.left)}`),
      step(1, `Advice that follows from the figures, with a reason`),
    ],
    watch: ['Higher sales or a higher contribution are not the test. Look at what is left after all costs of credit.', 'The investment is at total cost here, not at the selling price.', 'Take the return on the investment for a full year, not for the collection period.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [v, k] = [grab(s, /cost is (\d+)%/) / 100, grab(s, /return of (\d+)%/) / 100];
  const fixed = grab(s, /costs are ₹ ([\d,]+)/);
  const of = (l: string) => {
    const [sales, days, bad, chase] = [1, 2, 3, 4].map((c) => figure(s, l, c)) as [number, number, number, number];
    const inv = ((sales * v + fixed) / 360) * days;
    return { inv, left: sales * (1 - v - bad / 100) - chase - inv * k };
  };
  const [p, a, b] = [of('Present policy'), of('Policy A'), of('Policy B')];
  return noted(s, /year of (\d+)/) === 360 && agrees(s, { invP: p.inv, invB: b.inv, leftP: p.left, leftA: a.left, leftB: b.left });
}

export const policies = unitsFor('F24')(1, 'Three credit policies compared', 'Contribution, bad debts, collection cost and the return on money in debtors', { build, verify });
