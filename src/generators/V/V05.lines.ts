/** V05 templates on programmes and prices: conditions and budgets as lines, the best split over two years, and what the dual price of a budget says. */
import type { Template } from '../api';
import { toDecimals } from '@/engine/math/round';
import { highestLoanRate, npvNeeded, splitPlan, type Proposal } from '@/engine/investment/rationing';
import { shareOutBudget } from '@/engine/finance/investment';
import {
  LAKH, PERCENT, RUPEES, SPLIT, YEARS_NOW, at, byIndex, computedTextTemplate, drawProposals, err, figureTemplate, grab, index, keyed, lakh, letter,
  names, percents, pickOwner, proposals, readNumber, readProposals, rupees, sum, tidy, twoMarks,
} from './V05.shared';
import type { CommonError } from '@/content/types';
import { table } from '@/content/rich';

// ---------------------------------------------------------------- conditions as lines

interface Tie {
  id: string;
  /** What the case says, with the letters of two or three projects. */
  says: ((a: string, b: string, c: string) => string)[];
  line: (a: string, b: string, c: string) => string;
  why: string;
  wrong: (a: string, b: string, c: string) => [line: string, mistake: string, why: string][];
}
const TIES: Tie[] = [
  {
    id: 'one at most',
    says: [
      (a, b) => `Projects ${a} and ${b} would stand on the same plot. The firm may also leave the plot empty.`,
      (a, b) => `Projects ${a} and ${b} are two makes of the same machine. One is enough, and none is possible as well.`,
      (a, b) => `The licence allows the firm to open in one town only, ${a} or ${b}. It does not have to use the licence.`,
    ],
    line: (a, b) => `x${a} + x${b} ≤ 1`,
    why: 'The sum may be 0 or 1, but not 2.',
    wrong: (a, b) => [
      [`x${a} + x${b} = 1`, 'Forced one of the two.', 'The firm may also do without both.'],
      [`x${a} + x${b} ≥ 1`, 'Turned the sign round.', 'This would allow both and forbid none.'],
      [`x${b} ≤ x${a}`, 'Wrote a dependence.', `This would let ${b} in only beside ${a}.`],
    ],
  },
  {
    id: 'needs',
    says: [
      (a, b) => `Project ${b} is a second floor on the hall that project ${a} would build.`,
      (a, b) => `Project ${b} is a delivery app for the bakery that project ${a} would open. Without the bakery it makes no sense.`,
      (a, b) => `Project ${b} would sell the by-product of the plant in project ${a}. The plant can also run without it.`,
    ],
    line: (a, b) => `x${b} ≤ x${a}`,
    why: 'If the first project is not taken, its variable is 0, and the other one must be 0 too.',
    wrong: (a, b) => [
      [`x${a} ≤ x${b}`, 'Turned the dependence round.', `This would forbid ${a} without ${b}.`],
      [`x${a} = x${b}`, 'Tied the two in both directions.', `Project ${a} can also be done alone.`],
      [`x${a} + x${b} ≤ 1`, 'Wrote that they exclude each other.', 'They fit together well.'],
    ],
  },
  {
    id: 'one at least',
    says: [
      (a, b) => `The old boiler fails the safety test. Project ${a} or project ${b} would each cure this. Doing both is allowed.`,
      (a, b) => `The firm must enter the southern market, by project ${a}, by project ${b} or by both.`,
      (a, b) => `To keep its largest buyer, the firm has to add capacity through project ${a} or project ${b}. Both together are fine too.`,
    ],
    line: (a, b) => `x${a} + x${b} ≥ 1`,
    why: 'The sum may be 1 or 2, but not 0.',
    wrong: (a, b) => [
      [`x${a} + x${b} ≤ 1`, 'Turned the sign round.', 'This would allow neither of them and forbid both.'],
      [`x${a} + x${b} = 1`, 'Forbade both together.', 'The case allows both.'],
      [`x${a} = x${b}`, 'Tied the two together.', 'One of them alone is enough.'],
    ],
  },
  {
    id: 'exactly one',
    says: [
      (a, b) => `The lease ends, and the office has to move: to the building of project ${a} or to that of project ${b}. It cannot use both.`,
      (a, b) => `The firm must replace its accounting software now. Project ${a} and project ${b} are the two systems on offer.`,
    ],
    line: (a, b) => `x${a} + x${b} = 1`,
    why: 'One of them has to be 1 and the other 0.',
    wrong: (a, b) => [
      [`x${a} + x${b} ≤ 1`, 'Allowed the firm to do nothing.', 'One of the two has to be done.'],
      [`x${a} + x${b} ≥ 1`, 'Allowed both.', 'Only one of them can be used.'],
      [`x${a} = x${b}`, 'Tied the two together.', 'This would mean both or none.'],
    ],
  },
  {
    id: 'both or none',
    says: [
      (a, b) => `Project ${a} is a cement mill and project ${b} the railway line to it. Neither is of any use without the other.`,
      (a, b) => `A partner offers projects ${a} and ${b} as one package. The firm can take the package or leave it.`,
    ],
    line: (a, b) => `x${a} = x${b}`,
    why: 'The two variables are both 0 or both 1.',
    wrong: (a, b) => [
      [`x${b} ≤ x${a}`, 'Tied them in one direction only.', `This would allow ${a} without ${b}.`],
      [`x${a} + x${b} = 1`, 'Asked for one of the two.', 'One alone is of no use.'],
      [`x${a} + x${b} ≥ 1`, 'Asked for one of the two or both.', 'One alone is of no use, and none is possible too.'],
    ],
  },
  {
    id: 'two of three',
    says: [
      (a, b, c) => `The firm has two project managers. Projects ${a}, ${b} and ${c} would each need one of them full-time.`,
      (a, b, c) => `The dry dock has two berths. Projects ${a}, ${b} and ${c} would each block one of them for the whole year.`,
    ],
    line: (a, b, c) => `x${a} + x${b} + x${c} ≤ 2`,
    why: 'Any two of them may be 1, but not all three.',
    wrong: (a, b, c) => [
      [`x${a} + x${b} + x${c} ≥ 2`, 'Turned the sign round.', 'This would demand two projects or more.'],
      [`x${a} + x${b} + x${c} = 2`, 'Forced two projects.', 'Fewer than two are possible too.'],
      [`x${a} + x${b} + x${c} ≤ 1`, 'Allowed one project only.', 'There is room for two.'],
    ],
  },
  {
    id: 'needs both',
    says: [
      (a, b, c) => `Project ${c} is a bridge between the two halls that projects ${a} and ${b} would build. It needs both halls.`,
      (a, b, c) => `Project ${c} blends the oil of project ${a} with the oil of project ${b}. It cannot run if one of them is missing.`,
    ],
    line: (a, b, c) => `2x${c} ≤ x${a} + x${b}`,
    why: 'If the last variable is 1, the left side is 2, and so both others must be 1.',
    wrong: (a, b, c) => [
      [`x${c} ≤ x${a} + x${b}`, 'Was content with one of the two.', 'This line would allow the third project beside just one of them.'],
      [`2x${c} ≥ x${a} + x${b}`, 'Turned the dependence round.', 'This would force the third project as soon as one of the others is done.'],
      [`x${a} + x${b} + x${c} ≤ 2`, 'Wrote that all three cannot go together.', 'All three together is just what the case has in mind.'],
    ],
  },
  {
    id: 'needs one',
    says: [
      (a, b, c) => `Project ${c} is a packing line. It needs the output of project ${a} or that of project ${b}. One of them is enough.`,
      (a, b, c) => `Project ${c} is a canteen. It pays only if at least one of the two workshops, project ${a} and project ${b}, is built.`,
    ],
    line: (a, b, c) => `x${c} ≤ x${a} + x${b}`,
    why: 'If both others are 0, the third must be 0. If one of them is 1, it is free.',
    wrong: (a, b, c) => [
      [`2x${c} ≤ x${a} + x${b}`, 'Asked for both of the others.', 'One of them is enough.'],
      [`x${c} ≥ x${a} + x${b}`, 'Turned the dependence round.', 'This would force the third project, and forbid both others together.'],
      [`x${a} + x${b} + x${c} ≤ 1`, 'Wrote that they exclude each other.', 'The third project needs company.'],
    ],
  },
];

const TRIPLES = [['A', 'B', 'C'], ['B', 'D', 'E'], ['A', 'C', 'D'], ['C', 'D', 'E'], ['B', 'C', 'E']] as const;
const conditionLine = computedTextTemplate({
  id: 'V05.condition-as-a-line',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const t = rng.pick(TIES);
    const [a, b, c] = rng.pick(TRIPLES);
    const lines = t.wrong(a, b, c);
    const key = rng.int(0, 1);
    return {
      text: `In a 0-1 programme, each project has a variable x. It is 1 if the project is taken and 0 if not. ${rng.pick(t.says)(a, b, c)} Which line belongs in the programme?`,
      hints: ['Write down which pairs of 0 and 1 the case allows.', 'Test each line with these pairs.'],
      working: [{ title: 'The line', text: `${t.line(a, b, c)}. ${t.why}` }],
      explanation: `${t.line(a, b, c)}. ${t.why}`,
      correct: t.line(a, b, c),
      errors: lines.map(([l, mistake, why], i) => err(l, mistake, why, i === key ? true : undefined)),
    };
  },
  check(q) {
    for (const t of TIES) for (const [a, b, c] of TRIPLES) if (t.says.some((s) => q.prompt.text.includes(s(a, b, c)))) return t.line(a, b, c);
    return '';
  },
});

/** '30xA + 45xB − 20xC' */
const lineOf = (xs: readonly number[]): string => xs.map((x, i) => (x === 0 ? '' : `${x < 0 ? '−' : '+'} ${Math.abs(x)}x${letter(i)}`)).filter(Boolean).join(' ').replace(/^\+ /, '').replace(/^− /, '−');
const budgetLine = computedTextTemplate({
  id: 'V05.line-for-the-second-budget',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const now = [0, 1, 2].map(() => rng.step(20, 70, 5));
    const next = [rng.step(15, 60, 5), rng.step(15, 60, 5), -rng.step(10, 40, 5)];
    const [first, fresh] = [rng.step(80, 120, 10), rng.step(40, 75, 5)];
    const keep = rng.bool();
    const right = `${lineOf(next)} ≤ ${fresh}${keep ? ' + s' : ''}`;
    const slips: CommonError<string>[] = [
      err(`${lineOf(next.map(Math.abs))} ≤ ${fresh}${keep ? ' + s' : ''}`, 'Counted the cash that C brings in as an outlay.', 'It adds to the money of that year, so its sign is minus on the side of the uses.'),
      keep
        ? err(`${lineOf(next)} ≤ ${fresh}`, 'Left out the money that is kept.', 'What is not spent now can be used in a year.')
        : err(`${lineOf(next)} ≤ ${fresh} + s`, 'Carried over money that is lost.', 'Money that is not spent now has to be given back.'),
      err(`${lineOf(next)} ≥ ${fresh}${keep ? ' + s' : ''}`, 'Turned the sign round.', 'A budget is a ceiling, not a floor.'),
      err(`${lineOf(now)} ≤ ${fresh}${keep ? ' + s' : ''}`, 'Took the outlays of the first budget.', 'Each budget has a line of its own, with the flows of its own date.'),
    ];
    const shown = rng.shuffle(slips).slice(0, 3);
    return {
      text: `${pickOwner(rng)} sets up a linear programme for three projects over two budgets. xA, xB and xC are the shares of the projects that are taken up. The budget now is ${lakh(first)}. In a year there will be fresh money of ${lakh(fresh)}. Project C brings in cash by then, and this cash may be used. ${keep ? 'Money of the first budget that is not spent now is kept without interest. It is called s and may be used in a year.' : 'Money of the first budget that is not spent now goes back to the parent company.'} Which line stands for the budget **in a year**?`,
      tables: [table(['Project', 'Now', 'In a year'], now.map((x, i) => [letter(i), `Pays ${x}`, `${at(next, i) < 0 ? 'Brings in' : 'Pays'} ${Math.abs(at(next, i))}`]), 'Cash of each project (₹ lakh)')],
      hints: ['Uses of money on the left, sources on the right.', 'Cash that a project brings in lowers the need.'],
      working: [
        { title: 'Need in a year', text: lineOf(next) },
        { title: 'Money that is there', text: keep ? `${fresh} + s, where s = ${first} − (${lineOf(now)})` : `${fresh}` },
        { title: 'Line', text: right },
      ],
      explanation: `${right}. The programme also has a line for the budget now, and each share lies between 0 and 1.`,
      correct: right,
      errors: shown.map((e, i) => ({ ...e, ...(i === 0 ? { key: true as const } : {}) })),
    };
  },
  check(q) {
    const next = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ((r[2] ?? '').startsWith('Brings') ? -1 : 1) * readNumber(r[2]));
    return `${lineOf(next)} ≤ ${grab(q, /fresh money of ₹ (\d+) lakh/)}${q.prompt.text.includes('is kept') ? ' + s' : ''}`;
  },
});

// ---------------------------------------------------------------- the best split over two years

const isCorner = (x: number, y: number) => x > 0.01 && x < 0.99 && y > 0.01 && y < 0.99;
const split = figureTemplate({
  id: 'V05.best-split-over-two-years',
  conceptId: 'c4',
  difficulty: 'complex',
  format: LAKH,
  build(rng) {
    const [x, y] = [rng.pick([0.4, 0.5, 0.6, 0.8]), rng.pick([0.4, 0.5, 0.6, 0.8])];
    const ps: Proposal[] = [
      { outlays: [rng.step(40, 100, 10), rng.step(20, 60, 10)], npv: rng.int(16, 40) },
      { outlays: [rng.step(20, 70, 10), rng.step(40, 100, 10)], npv: rng.int(16, 40) },
    ];
    const [a, b] = [at(ps, 0), at(ps, 1)];
    const budgets = [0, 1].map((t) => tidy(x * at(a.outlays, t) + y * at(b.outlays, t)));
    if (budgets.some((v) => !Number.isInteger(v))) return null;
    const p = splitPlan(ps, budgets);
    if (p.unsure || !isCorner(at(p.shares, 0), at(p.shares, 1)) || Math.abs(at(p.shares, 0) - x) > 1e-9 || p.prices.some((v) => v < 0.02)) return null;
    // One project first, then as much of the other as both budgets allow.
    const lead = (i: 0 | 1) => {
      const [m, o] = [at(ps, i), at(ps, 1 - i)];
      const s = Math.min(1, ...budgets.map((v, t) => v / at(m.outlays, t)));
      const r = Math.max(0, Math.min(1, ...budgets.map((v, t) => (v - s * at(m.outlays, t)) / at(o.outlays, t))));
      return tidy(s * m.npv + r * o.npv);
    };
    const first = shareOutBudget(ps.map((q) => ({ outlay: at(q.outlays, 0), npv: q.npv })), at(budgets, 0));
    const alone = tidy(sum(first.map((s, i) => s * at(ps, i).npv)));
    const [l0, l1] = [lead(0), lead(1)];
    return {
      text: `${pickOwner(rng)} can spend ${lakh(at(budgets, 0))} now and ${lakh(at(budgets, 1))} in a year on the two projects below. What is the highest total NPV?`,
      tables: [proposals(ps, YEARS_NOW)],
      conventions: [SPLIT, 'A share needs the same part of both outlays. Money that is not spent now cannot be kept for the next year.'],
      hints: ['Write one line for each budget.', 'At the best plan both budgets are used up here. Solve the two equations.'],
      working: [
        { title: 'Budget now', text: `${at(a.outlays, 0)}xA + ${at(b.outlays, 0)}xB = ${at(budgets, 0)}` },
        { title: 'Budget in a year', text: `${at(a.outlays, 1)}xA + ${at(b.outlays, 1)}xB = ${at(budgets, 1)}` },
        { title: 'Shares', text: `xA = ${x}, xB = ${y}` },
        { title: 'NPV', text: `${x} × ${a.npv} + ${y} × ${b.npv} = ${lakh(p.npv)}` },
      ],
      explanation: `With ${tidy(x * 100)}% of A and ${tidy(y * 100)}% of B, both budgets are used up and the total is ${lakh(p.npv)}. At the other corners it is lower.`,
      answer: tidy(p.npv),
      errors: keyed(rng, [
        err(Math.max(l0, l1), 'Took as much as possible of one project first.', 'It uses up one budget while money of the other is left over. A mixture adds more.'),
        err(alone, 'Looked at the first budget only.', `In a year, this plan would need more than ${lakh(at(budgets, 1))}.`),
        err(Math.min(l0, l1), 'Started with the project that fits the budgets less well.', 'Compare all corners of the feasible region.'),
        err(a.npv + b.npv, 'Took both projects in full.', 'The money does not reach for that.'),
        err(tidy((a.npv + b.npv) * Math.min(...budgets.map((v, t) => v / (at(a.outlays, t) + at(b.outlays, t))))), 'Took the same share of both projects.', 'The shares may differ, and the best plan uses this.'),
      ], 2),
    };
  },
  check: (q) => tidy(splitPlan(readProposals(q), [grab(q, /spend ₹ ([\d,]+) lakh now/), grab(q, /now and ₹ ([\d,]+) lakh/)]).npv),
});

// ---------------------------------------------------------------- the dual price

const nextLakh = figureTemplate({
  id: 'V05.worth-of-the-next-lakh',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const ps = drawProposals(rng, 4, 20, 80, 0.04)?.map((p) => ({ ...p, npv: 0, rate: rng.step(0.12, 0.6, 0.05) }));
    if (!ps || new Set(ps.map((p) => p.rate)).size < 4) return null;
    const list = ps.map((p) => ({ outlays: p.outlays, npv: tidy(at(p.outlays, 0) * p.rate) }));
    const need = sum(list.map((p) => at(p.outlays, 0)));
    const budget = Math.round((need * rng.pick([0.4, 0.5, 0.6, 0.7])) / 10) * 10 + 5;
    const order = byIndex(list);
    let left = budget;
    const place = order.findIndex((i) => (left -= at(at(list, i).outlays, 0)) < 0);
    if (place < 1 || place > 2) return null;
    const [cut, before, after] = [at(order, place), at(order, place - 1), at(order, place + 1)];
    const lift = (i: number) => Math.round(index(at(list, i)) * 1_00_000);
    const total = sum(shareOutBudget(list.map((p) => ({ outlay: at(p.outlays, 0), npv: p.npv })), budget).map((s, i) => s * at(list, i).npv));
    return {
      text: `${pickOwner(rng)} has ${lakh(budget)} for the projects below, and the plan with the highest NPV uses all of it. By how much would the total NPV rise if the budget were ${lakh(1)} higher?`,
      tables: [proposals(list)],
      conventions: [SPLIT, 'The limit holds for this year only.'],
      hints: ['Into which project would the next rupee go?'],
      working: [
        { title: 'Order by NPV for each rupee', text: order.map((i) => `${letter(i)} ${tidy(index(at(list, i)))}`).join(', ') },
        { title: 'Where the money runs out', text: `After ${names(order.slice(0, place))} in full, the rest pays for a part of ${letter(cut)}` },
        { title: 'Next ₹ 1 lakh', text: `₹ 1,00,000 × ${tidy(index(at(list, cut)))} = ${rupees(lift(cut))}` },
      ],
      explanation: `The next rupee goes into project ${letter(cut)} and adds ₹ ${tidy(index(at(list, cut)))}. This is the dual price of the budget. It holds until ${letter(cut)} is taken in full.`,
      answer: lift(cut),
      errors: keyed(rng, [
        err(lift(before), `Used project ${letter(before)}, the last one taken in full.`, 'It cannot be done twice. The next rupee goes to the project that is cut.'),
        err(lift(after), `Used project ${letter(after)}, the next one on the list.`, `Project ${letter(cut)} is not yet complete, and it earns more.`),
        err(lift(at(order, 0)), 'Used the best project.', 'It is in the plan in full already.'),
        err(Math.round((total / budget) * 1_00_000), 'Used the average of the plan.', 'What counts is the last project on the list, not the average.'),
        err(lift(at(order, 3)), 'Used the last project of the table by rank.', 'There is a better use for the next rupee.'),
      ], 2),
    };
  },
  check(q) {
    const ps = readProposals(q);
    const b = grab(q, /has ₹ ([\d,]+) lakh/);
    const best = (x: number) => sum(shareOutBudget(ps.map((p) => ({ outlay: at(p.outlays, 0), npv: p.npv })), x).map((s, i) => s * at(ps, i).npv));
    return Math.round((best(b + 1) - best(b)) * 1_00_000);
  },
});

const loanRate = figureTemplate({
  id: 'V05.highest-loan-rate',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const price = rng.step(0.05, 0.4, 0.01);
    const k = rng.int(9, 18);
    const answer = tidy(highestLoanRate(price, k));
    return {
      text: `Money is short at ${pickOwner(rng)} this year only. In the best plan for its divisible projects, the dual price of the budget is ₹ ${tidy(price)} of NPV for each rupee. The cost of capital is ${k}%. The firm could borrow a little more for exactly one year, and pay back the loan with interest out of funds that are not short then. Up to which yearly rate of interest is this worth while?`,
      conventions: ['NPV is measured after the outlay. The extra sum is so small that the dual price does not change. Ignore tax.'],
      hints: ['What does one borrowed rupee bring in money of today: the rupee itself and the NPV on it?', 'What may be paid back in a year for that?'],
      working: [
        { title: 'A borrowed rupee, today', text: `1 + ${tidy(price)} = ₹ ${tidy(1 + price)}` },
        { title: 'The same in a year', text: `${tidy(1 + price)} × ${tidy(1 + k / 100)} = ₹ ${tidy((1 + price) * (1 + k / 100))}` },
        { title: 'Highest rate', text: `${tidy(answer)}%` },
      ],
      explanation: `A loan pays up to ${tidy(answer)}%. A dearer loan would cost more than the extra investment brings.`,
      answer,
      errors: keyed(rng, [
        err(tidy(price * 100 + k), 'Added the two figures.', 'The gain of today can itself earn the cost of capital for a year, so the factors are multiplied.'),
        err(tidy(price * 100 * (1 + k / 100)), 'Left out the cost of capital on the rupee itself.', 'At a dual price of nil, a loan at the cost of capital would still be fair.'),
        err(tidy(price * 100), 'Took the dual price for a rate of interest.', 'It is a gain on top of the cost of capital.'),
        err(k, 'Stopped at the cost of capital.', 'While money is short, an extra rupee brings more than that.'),
        err(tidy(price * 100 + k + 2 * price * k), 'Counted the product of the two figures twice.', 'It comes once when the factors are multiplied.'),
      ], 2),
    };
  },
  check(q) {
    const [price, k] = [grab(q, /budget is ₹ ([\d.]+\d) of NPV/), at(percents(q), 0)];
    // The rate at which the loan leaves nothing: 1 + price − (1 + r) ÷ (1 + k) = 0.
    let [lo, hi] = [0, 200];
    for (let i = 0; i < 80; i++) { const r = (lo + hi) / 2; if (1 + price - (1 + r / 100) / (1 + k / 100) > 0) lo = r; else hi = r; }
    return tidy(lo);
  },
});

const hurdle = figureTemplate({
  id: 'V05.npv-that-a-new-project-needs',
  conceptId: 'c7',
  difficulty: 'medium',
  format: LAKH,
  build(rng) {
    const prices = [rng.step(0.15, 0.5, 0.05), rng.step(0.05, 0.4, 0.05)].map(tidy);
    const outlays = [rng.step(20, 80, 10), rng.step(10, 60, 10)];
    if (at(prices, 0) === at(prices, 1) || at(outlays, 0) === at(outlays, 1)) return null;
    const answer = tidy(npvNeeded(outlays, prices));
    const [p, r, o, n] = [at(prices, 0), at(prices, 1), at(outlays, 0), at(outlays, 1)];
    return {
      text: `${pickOwner(rng)} has set up the best plan for its divisible projects under two budgets. The dual price is ₹ ${p} of NPV for each rupee of the budget now, and ₹ ${r} for each rupee of the budget in a year. A further divisible project turns up. It needs ${lakh(o)} now and ${lakh(n)} in a year. Which NPV must it have, at the least, to earn a place in the plan?`,
      conventions: ['Both budgets are used up. The dual prices are stated in NPV, that is in money of today.'],
      hints: ['The new project takes money away from others. What would that money have earned?'],
      working: [
        { title: 'Earned elsewhere by the money now', text: `${o} × ${p} = ${lakh(o * p)}` },
        { title: 'Earned elsewhere by the money in a year', text: `${n} × ${r} = ${lakh(n * r)}` },
        { title: 'NPV needed', text: lakh(answer) },
      ],
      explanation: `The project must add more than ${lakh(answer)}, since this is what the other projects lose. Under rationing an NPV above nil is not enough.`,
      answer,
      errors: keyed(rng, [
        err(tidy(o * p), 'Charged the money of today only.', 'The budget in a year is short as well.'),
        err(tidy((o + n) * p), 'Charged both outlays at the first price.', 'Each budget has a price of its own.'),
        err(tidy((o + n) * r), 'Charged both outlays at the second price.', 'Each budget has a price of its own.'),
        err(tidy((o + n) * (p + r)), 'Added up the prices and the outlays, and multiplied then.', 'Each outlay goes with the price of its own budget.'),
        err(tidy(o * r + n * p), 'Exchanged the two prices.', 'The first price belongs to the money of today.'),
      ], 2),
    };
  },
  check: (q) => tidy(grab(q, /needs ₹ ([\d,]+) lakh now/) * grab(q, /price is ₹ ([\d.]+\d) of NPV/) + grab(q, /now and ₹ ([\d,]+) lakh in a year/) * grab(q, /budget now, and ₹ ([\d.]+\d) for/)),
});

const loanAcross = figureTemplate({
  id: 'V05.loan-paid-from-a-short-budget',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [k, f] = rng.pick([[8, 0.926], [10, 0.909], [12, 0.893], [14, 0.877], [15, 0.87], [16, 0.862]] as const);
    const [now, next] = [tidy(rng.step(0.25, 0.6, 0.05)), tidy(rng.step(0.05, 0.2, 0.01))];
    const rate = (a: number, b: number) => (a / b - 1) * 100;
    const answer = rate(1 + now, f + next);
    if (answer < 5 || answer > 60) return null;
    return {
      text: `Money is short at ${pickOwner(rng)} this year and next year. In the best plan for its divisible projects, one more rupee now adds ₹ ${now} of NPV, and one more rupee of next year’s budget adds ₹ ${next} of NPV. A lender offers a loan for exactly one year. It would be paid back with interest **out of next year’s budget**. The cost of capital is ${k}%, and the factor for one year is ${f}. Up to which rate of interest is the loan worth while?`,
      conventions: ['NPV is measured after the outlay, in money of today. The loan is so small that the two dual prices do not change. Ignore tax.'],
      hints: ['A borrowed rupee brings 1 plus the dual price of today.', 'A rupee paid back costs its present value, and also the NPV that next year’s budget would have earned with it.'],
      working: [
        { title: 'One borrowed rupee brings', text: `1 + ${now} = ₹ ${tidy(1 + now)}` },
        { title: 'One rupee paid back costs', text: `${f} + ${next} = ₹ ${tidy(f + next)}` },
        { title: 'Rupees that may be paid back', text: `${tidy(1 + now)} ÷ ${tidy(f + next)} = ${tidy(Math.round(((1 + now) / (f + next)) * 1e4) / 1e4)}` },
        { title: 'Highest rate', text: `${toDecimals(answer, 2)}%` },
      ],
      explanation: 'The loan moves money from a year in which it is short to a year in which it is short as well. So each rupee paid back is charged with the dual price of next year.',
      answer,
      errors: keyed(rng, [
        err(rate(1 + now, f), 'Took next year’s money for free.', 'It is short too. Each rupee paid back takes some NPV away.'),
        err(rate(1 + now - next, f), 'Charged next year’s price on the loan, but not on the interest.', 'The interest also comes out of next year’s budget.'),
        err(tidy((now - next) * 100 + k), 'Took the difference of the two prices and added the cost of capital.', 'The interest also comes out of next year’s budget, and the factors have to be multiplied.'),
        err(tidy((now - next) * 100), 'Compared the two prices only.', 'A year also has the cost of capital in it.'),
      ], 2),
    };
  },
  check(q) {
    const [now, next, f] = [grab(q, /rupee now adds ₹ ([\d.]+\d) of/), grab(q, /budget adds ₹ ([\d.]+\d) of/), grab(q, /one year is ([\d.]+\d)\./)];
    return 100 * ((1 + now) / (f + next)) - 100;
  },
});

export const lineTemplates: Template[] = [conditionLine, budgetLine, split, nextLakh, loanRate, hurdle, loanAcross].map((t) => twoMarks(t as Template));
