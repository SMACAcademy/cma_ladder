/** F17.d2: the marginal cost of new money in bands, set against a list of projects. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F17');
const LAKH = 100_000;

/** Cost in rupees of the first `raised` rupees, when each source gets dearer past its break point. */
function yearlyCost(raised: number, wd: number, d: readonly [number, number], e: readonly [number, number], loanEnds: number, keptEnds: number): number {
  const base = (wd * d[0] + (100 - wd) * e[0]) / 100;
  return (raised * base + (Math.max(0, raised - loanEnds) * wd * (d[1] - d[0]) + Math.max(0, raised - keptEnds) * (100 - wd) * (e[1] - e[0])) / 100) / 100;
}

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const wd = rng.pick([30, 40, 50]);
  const tax = rng.pick([20, 25, 30, 40]);
  const gross = rng.pick([9, 10, 11]);
  const steeper = gross + rng.pick([2, 3]);
  const after = (x: number) => (x * (100 - tax)) / 100;
  const d = [after(gross), after(steeper)] as const;
  const e = [rng.int(14, 16), rng.int(17, 19)] as const;
  const [keptEnds, loanEnds] = rng.shuffle([rng.step(30, 60, 10), rng.step(80, 120, 10)]) as [number, number];
  const [kept, loan] = [(keptEnds * (100 - wd)) / 100, (loanEnds * wd) / 100];
  const mix = (x: number, y: number) => (wd * x + (100 - wd) * y) / 100;
  const [first, second] = [Math.min(keptEnds, loanEnds), Math.max(keptEnds, loanEnds)];
  const middle = keptEnds < loanEnds ? mix(d[0], e[1]) : mix(d[1], e[0]);
  const bands = [mix(d[0], e[0]), middle, mix(d[1], e[1])] as const;
  /** The dearest money a project uses when it brings the total up to this sum. */
  const costAt = (total: number) => (total <= first ? bands[0] : total <= second ? bands[1] : bands[2]);

  const outlays = [rng.step(20, 40, 5), rng.step(25, 50, 5), rng.step(20, 45, 5), rng.step(20, 40, 5)];
  const totals = outlays.map((_, i) => outlays.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const [t1, t2, t3] = totals as [number, number, number, number];
  // The first two pass, and the third earns less than its dearest and its cheapest money.
  if (t2 <= first || t2 > second) return null;
  const up = (x: number) => Math.ceil(x * 2 + 0.5) / 2;
  const down = (x: number) => Math.floor(x * 2 - 0.5) / 2;
  const third = down(costAt(t2 + 0.01));
  const returns = [up(costAt(t1)) + rng.pick([2, 2.5, 3]), up(costAt(t2)), third, third - rng.pick([0.5, 1])];
  if ((returns[0] as number) <= (returns[1] as number) || third <= bands[0] || third >= (returns[1] as number) || t3 <= t2) return null;
  // Costs that end within two decimals, so that a learner's own rounding does no harm.
  if (!whole(...bands.map((b) => b * 100), ...d.map((x) => x * 100))) return null;
  const cost = Math.round(yearlyCost(t2 * LAKH, wd, d, e, loanEnds * LAKH, keptEnds * LAKH) * 1e6) / 1e6;
  const loanUsed = (t2 * wd) / 100;
  if (!whole(cost, kept * LAKH, loan * LAKH, loanUsed * LAKH)) return null;
  const earned = ((outlays[0] as number) * (returns[0] as number) + (outlays[1] as number) * (returns[1] as number)) * 1000;
  if (!whole(earned)) return null;

  const equityUsed = t2 - loanUsed;
  const parts = ([
    ['Loan at the lower rate', Math.min(loanUsed, loan), d[0]],
    ['Loan at the higher rate', Math.max(loanUsed - loan, 0), d[1]],
    ['Retained earnings', Math.min(equityUsed, kept), e[0]],
    ['New equity shares', Math.max(equityUsed - kept, 0), e[1]],
  ] as [string, number, number][]).filter(([, amount]) => amount > 0);

  const letters = ['P', 'Q', 'R', 'S'];
  const order = rng.shuffle([0, 1, 2, 3]);
  const L = (x: number) => inr(Math.round(x * LAKH));
  const keptFirst = keptEnds < loanEnds;
  const label = (i: number) => letters[order.indexOf(i)] as string;
  const projects = order.map((k, row) => [`Project ${letters[row]}`, L(outlays[k] as number), pct(returns[k] as number)]);

  return {
    prompt: {
      text: `${firm} raises all its new money as ${wd}% debt and ${100 - wd}% equity. It pays income tax at ${tax}%.\n\n- A bank will lend up to ${L(loan)} at ${gross}% interest. Any further loan will carry ${steeper}%.\n- This year’s retained earnings will be ${L(kept)}. They cost ${e[0]}%.\n- After that, equity must come from new shares, which cost ${e[1]}%.\n\nThe company has a choice of the four projects below. They do not depend on one another, and all have the usual risk of its business.\n\n(a) At what totals of new money does its marginal cost of capital change?\n(b) Work out the marginal cost in each band.\n(c) Which projects should be accepted? Give the outlay, and what the money raised for them costs in a year.\n(d) In two or three sentences, say why the first band’s cost is not used for every project.`,
      tables: [{ head: ['Project', 'Outlay', 'Internal rate of return'], rows: projects }],
    },
    conventions: [
      'Every rupee raised keeps to the mix. The interest rates are before tax, and the costs of equity need no change.',
      'Take projects in order of return, the highest first. Each is accepted whole or not at all, and only if it earns more than the money it uses.',
      'Give marginal costs to two decimal places where they are not whole.',
    ],
    checkpoints: [
      rupeeCheck('kept', 'Total raised when retained earnings run out', keptEnds * LAKH, 'They cover only the equity part of each rupee.'),
      rupeeCheck('loan', 'Total raised when the cheaper loan runs out', loanEnds * LAKH, 'The loan covers only the debt part of each rupee.'),
      rupeeCheck('spend', 'Outlay on the projects accepted', t2 * LAKH, 'List the projects from the best return down, and add up the outlays.'),
      rupeeCheck('debt', 'Debt raised for the projects accepted', loanUsed * LAKH, 'The mix holds for the whole sum.', (o) => ((o.spend ?? 0) * wd) / 100),
      rupeeCheck('cost', 'Yearly cost of the money raised for them', cost, 'Cost each band by itself, or cost the debt and the equity one after the other.', (o) => yearlyCost(o.spend ?? 0, wd, d, e, o.loan ?? 0, o.kept ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Break points**\nRetained earnings run out at ${L(kept)} ÷ ${100 - wd}% = **${L(keptEnds)}**.\nThe cheaper loan runs out at ${L(loan)} ÷ ${wd}% = **${L(loanEnds)}**.`,
      },
      {
        text: `**(b) Marginal cost in each band**\nDebt costs ${gross}% × ${100 - tax}% = ${pct(d[0])} after tax, and later ${steeper}% × ${100 - tax}% = ${pct(d[1])}.`,
        tables: [
          {
            caption: 'Marginal cost of capital',
            head: ['New money in all', 'Debt', 'Equity', 'Marginal cost'],
            rows: [
              [`Up to ${L(first)}`, pct(d[0]), `${e[0]}%`, `**${pct(bands[0])}**`],
              [`${L(first)} to ${L(second)}`, pct(keptFirst ? d[0] : d[1]), `${keptFirst ? e[1] : e[0]}%`, `**${pct(bands[1])}**`],
              [`Above ${L(second)}`, pct(d[1]), `${e[1]}%`, `**${pct(bands[2])}**`],
            ],
          },
        ],
      },
      {
        text: '**(c) Projects**',
        tables: [
          {
            caption: 'Projects from the best return down',
            head: ['Project', 'Return', 'Total raised with it', 'Its money costs', 'Decision'],
            rows: [0, 1, 2, 3].map((k) => {
              const total = k < 2 ? (totals[k] as number) : t2 + (outlays[k] as number);
              return [label(k), pct(returns[k] as number), L(total), k < 2 ? `At most ${pct(costAt(total))}` : `At least ${pct(costAt(t2 + 0.01))}`, k < 2 ? '**Accept**' : 'Reject'];
            }),
          },
          statement('Money raised for the projects accepted', ['Amount (₹)', 'Cost', 'Yearly cost (₹)'], [
            ...parts.map(([l, amount, c]): [string, number, string, number] => [l, amount * LAKH, pct(c), amount * 1000 * c]),
            ['**Total**', t2 * LAKH, '', cost],
          ]),
        ],
      },
      {
        text: `Accept **${label(0)} and ${label(1)}**, with an outlay of **${L(t2)}**. Debt gives ${wd}% of it, or **${L(loanUsed)}**. The money costs **${inr(cost)}** a year, and the two projects earn ${inr(earned)} a year on their outlay. Project ${label(2)} earns ${pct(third)}, but every rupee for it would cost ${pct(costAt(t2 + 0.01))} or more. Project ${label(3)} earns even less.`,
      },
      {
        text: `**(d) Why not one rate?**\nThe cost of ${pct(bands[0])} holds only for the first ${L(first)}. After that, ${keptFirst ? 'retained earnings are used up and new shares cost more' : 'the cheaper loan is used up and the bank asks for more'}. Project ${label(2)} would pass a test at ${pct(bands[0])}, but it would earn less than its own money costs, and the shareholders would bear the loss.`,
      },
    ],
    guide: [
      step(1, `Break point of ${L(keptEnds)} for retained earnings`),
      step(1, `Break point of ${L(loanEnds)} for the cheaper loan`),
      step(1, `Cost of debt after tax: ${pct(d[0])} and ${pct(d[1])}`),
      step(1, `Marginal cost in the first two bands: ${pct(bands[0])} and ${pct(bands[1])}`),
      step(0.5, `Marginal cost above ${L(second)}: ${pct(bands[2])}`),
      step(1, `Projects ranked by return, with ${label(0)} and ${label(1)} accepted for ${L(t2)}`),
      step(0.5, `Yearly cost of the money raised, ${inr(cost)}`),
      step(1, 'Reason why the first band’s cost would let in a project that loses value'),
    ],
    watch: [
      'Divide by the share of the source in the mix. The retained earnings alone are not the break point.',
      'The bank’s rates are before tax. Take the tax off first.',
      'Going past a break point does not make the earlier rupees dearer. Only the extra money costs more.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const wd = grab(s, /as (\d+)% debt/);
  const keep = 1 - grab(s, /income tax at (\d+)%/) / 100;
  const [loan, kept] = [grab(s, /lend up to ₹ ([\d,]+)/), grab(s, /earnings will be ₹ ([\d,]+)/)];
  const [i1, i2] = [grab(s, /at (\d+)% interest/) * keep, grab(s, /will carry (\d+)%/) * keep];
  const [k1, k2] = [grab(s, /They cost (\d+)%/), grab(s, /shares, which cost (\d+)%/)];
  const list = ['P', 'Q', 'R', 'S'].map((x) => ({ out: figure(s, `Project ${x}`, 1), irr: figure(s, `Project ${x}`, 2) })).sort((a, b) => b.irr - a.irr);
  let [spend, cost] = [0, 0];
  const costOf = (total: number) => {
    const [debt, equity] = [(total * wd) / 100, total - (total * wd) / 100];
    return (Math.min(debt, loan) * i1 + Math.max(debt - loan, 0) * i2 + Math.min(equity, kept) * k1 + Math.max(equity - kept, 0) * k2) / 100;
  };
  for (const p of list) {
    const extra = costOf(spend + p.out) - cost;
    if ((p.out * p.irr) / 100 <= extra) continue;
    spend += p.out;
    cost += extra;
  }
  return agrees(s, { kept: (100 * kept) / (100 - wd), loan: (100 * loan) / wd, spend, debt: (spend * wd) / 100, cost });
}

export const bandsUnit = unitOf(2, 'How much new money, and at what cost?', 'Break points, the marginal cost of capital in bands, and the choice among four projects', { build, verify });
