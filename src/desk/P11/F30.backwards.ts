/** F30.d2: the statements of two companies rebuilt from their degrees of leverage, and a reading of their risks. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole, type Row } from './F16.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F30');
const x2 = (n: number) => toDecimals(n, 2);

interface Firm {
  name: string;
  interest: number;
  variable: number;
  o: number;
  f: number;
}
function rebuild({ interest, variable, o, f }: Firm, tax: number) {
  const ebit = (interest * f) / (f - 1);
  const contribution = ebit * o;
  const sales = (contribution * 100) / (100 - variable);
  const ebt = ebit - interest;
  const r = { sales, cost: sales - contribution, contribution, fixed: contribution - ebit, ebit, interest, ebt, tax: (ebt * tax) / 100, after: (ebt * (100 - tax)) / 100 };
  // Division leaves a trace of noise on whole results.
  return whole(...Object.values(r)) ? (Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v)])) as typeof r) : r;
}

function build(rng: Rng): DeskSheet | null {
  const tax = rng.pick([20, 25, 30, 40]);
  const names = [pickCompany(rng), pickCompany(rng)] as const;
  const pair = rng.shuffle([
    { o: rng.pick([3, 4, 5]), f: rng.pick([1.25, 1.5]) },
    { o: rng.pick([1.5, 2]), f: rng.pick([2.5, 3, 4]) },
  ]);
  const firms = names.map((name, i): Firm => ({ name, interest: rng.step(4, 20, 1) * 50_000, variable: rng.pick([40, 50, 60, 75]), ...(pair[i] as { o: number; f: number }) })) as [Firm, Firm];
  const [a, b] = firms.map((x) => rebuild(x, tax)) as [ReturnType<typeof rebuild>, ReturnType<typeof rebuild>];
  if (names[0] === names[1] || !whole(...Object.values(a), ...Object.values(b))) return null;
  if (a.sales > 60_000_000 || b.sales > 60_000_000 || Math.max(a.sales, b.sales) > 6 * Math.min(a.sales, b.sales)) return null;
  const [A, B] = firms;
  const [da, db] = [A.o * A.f, B.o * B.f];
  if (Math.abs(da - db) < 0.4) return null;
  const high = da > db ? A : B;
  const business = A.o > B.o ? A : B;
  const finance = business === A ? B : A;
  const row = (label: string, k: keyof typeof a): Row => [label, a[k], b[k]];
  const back = (x: Firm, r: typeof a) =>
    `**${x.name}**\nEBIT ÷ (EBIT − ${inr(x.interest)}) = ${x.f}. So EBIT = ${inr(x.interest)} × ${x.f} ÷ ${pct(x.f - 1).replace('%', '')} = **${inr(r.ebit)}**.\nContribution = ${inr(r.ebit)} × ${x.o} = ${inr(r.contribution)}.\nSales = ${inr(r.contribution)} ÷ ${100 - x.variable}% = **${inr(r.sales)}**.\nFixed operating cost = ${inr(r.contribution)} − ${inr(r.ebit)} = **${inr(r.fixed)}**.`;
  const fall = 10;

  return {
    prompt: {
      text: `An investor has only the figures below for two companies. Neither of them has preference shares, and both pay income tax at ${tax}%.\n\n(a) Rebuild the statement of each company, from sales down to profit after tax.\n(b) Work out the degree of combined leverage of each. If sales fall by ${fall}%, by what percentage will its earnings per share fall?\n(c) In three or four sentences, compare the business risk and the financial risk of the two companies.`,
      tables: [
        {
          head: ['Particulars', A.name, B.name],
          rows: [
            ['Yearly interest', inr(A.interest), inr(B.interest)],
            ['Variable cost, as a part of sales', `${A.variable}%`, `${B.variable}%`],
            ['Degree of operating leverage', String(A.o), String(B.o)],
            ['Degree of financial leverage', String(A.f), String(B.f)],
          ],
        },
      ],
    },
    conventions: ['EBIT is the profit before interest and tax.', 'The degrees hold at the present sales. Selling prices, variable cost of a unit, fixed cost and interest do not change.'],
    checkpoints: [
      rupeeCheck('ea', `EBIT of ${A.name}`, a.ebit, 'The degree of financial leverage is EBIT ÷ (EBIT − interest). Solve it for EBIT.'),
      rupeeCheck('sa', `Sales of ${A.name}`, a.sales, 'First EBIT × operating leverage, which is the contribution. Then the part of sales that is contribution.', (v) => ((v.ea ?? 0) * A.o * 100) / (100 - A.variable)),
      rupeeCheck('fa', `Fixed operating cost of ${A.name}`, a.fixed, 'Contribution less EBIT.', (v) => (v.ea ?? 0) * (A.o - 1)),
      rupeeCheck('eb', `EBIT of ${B.name}`, b.ebit, 'As for the first company.'),
      rupeeCheck('sb', `Sales of ${B.name}`, b.sales, 'As for the first company, with its own ratio of variable cost.', (v) => ((v.eb ?? 0) * B.o * 100) / (100 - B.variable)),
      rupeeCheck('fb', `Fixed operating cost of ${B.name}`, b.fixed, 'Contribution less EBIT.', (v) => (v.eb ?? 0) * (B.o - 1)),
    ],
    answer: [
      { text: `**(a) Working upwards from the interest**\n${back(A, a)}` },
      {
        text: back(B, b),
        tables: [
          statement('Statements rebuilt (₹)', [A.name, B.name], [
            row('Sales', 'sales'),
            row('Less: Variable cost', 'cost'),
            row('**Contribution**', 'contribution'),
            row('Less: Fixed operating cost', 'fixed'),
            row('**EBIT**', 'ebit'),
            row('Less: Interest', 'interest'),
            row('**Profit before tax**', 'ebt'),
            row(`Less: Income tax at ${tax}%`, 'tax'),
            row('**Profit after tax**', 'after'),
          ]),
        ],
      },
      {
        text: `**(b) Combined leverage**\n${A.name}: ${A.o} × ${A.f} = **${x2(da)}**. If sales fall by ${fall}%, earnings per share fall by **${pct(da * fall)}**.\n${B.name}: ${B.o} × ${B.f} = **${x2(db)}**. If sales fall by ${fall}%, earnings per share fall by **${pct(db * fall)}**.`,
      },
      {
        text: `**(c) The two risks**\n- ${business.name} has the higher business risk. Its operating leverage is ${business.o}, so its fixed operating cost is large beside its operating profit. Its margin of safety is only ${pct(100 / business.o)} of sales, against ${pct(100 / finance.o)} for ${finance.name}.\n- ${finance.name} has the higher financial risk. Its financial leverage is ${finance.f}, which means that interest takes ${pct((100 * (finance.f - 1)) / finance.f)} of its EBIT. In ${business.name} interest takes ${pct((100 * (business.f - 1)) / business.f)}.\n- In all, the shareholders of ${high.name} bear more risk, as its combined leverage is the higher one.\n- ${business.name} should be slow to borrow more. ${finance.name} can lower its risk by repaying debt, without touching its operations.`,
      },
    ],
    guide: [
      step(1, `EBIT of ${inr(a.ebit)} and ${inr(b.ebit)}, from interest and financial leverage`),
      step(1, `Contribution of ${inr(a.contribution)} and ${inr(b.contribution)}, from operating leverage`),
      step(1, `Sales of ${inr(a.sales)} and ${inr(b.sales)}, from the contribution ratio`),
      step(1, `Statements complete, with fixed cost of ${inr(a.fixed)} and ${inr(b.fixed)}, down to profit after tax`),
      step(1, `Combined leverage of ${x2(da)} and ${x2(db)}, applied to the fall of ${fall}%`),
      step(1, 'Business risk compared, by operating leverage or margin of safety'),
      step(1, 'Financial risk compared, and a word on the two together'),
    ],
    watch: [
      'Start from the interest. It is the only sum of money that you are given.',
      'The operating degree is applied to EBIT, and not to the profit before tax.',
      'Divide the contribution by what is left after variable cost, and not by the variable cost ratio.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const one = (c: number) => {
    const [i, v, o, f] = ['Yearly interest', 'Variable cost, as a part of sales', 'Degree of operating leverage', 'Degree of financial leverage'].map((l) => figure(s, l, c)) as [number, number, number, number];
    const ebit = i / (1 - 1 / f);
    return { ebit, sales: (o * ebit) / (1 - v / 100), fixed: (o - 1) * ebit };
  };
  const [a, b] = [one(1), one(2)];
  return grab(s, /income tax at (\d+)%/) > 0 && agrees(s, { ea: a.ebit, sa: a.sales, fa: a.fixed, eb: b.ebit, sb: b.sales, fb: b.fixed });
}

export const backwardsUnit = unitOf(2, 'Two companies rebuilt from their degrees', 'Statements from sales to profit after tax, worked back from interest and leverage, and a comparison of risks', { build, verify });
