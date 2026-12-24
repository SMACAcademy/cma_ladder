/** V05.d3: two divisible projects over two budgets as a linear programme, its dual prices, a new project and a loan. */
import type { Rng } from '@/generators/rng';
import { pvFactors } from '@/engine/finance/investment';
import { splitPlan, type Proposal } from '@/engine/investment/rationing';
import type { DeskSheet } from '../types';
import { at, factorText, grab, sum, tidy } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Bhoomi Developers', a: 'a housing estate', b: 'an office park', n: 'a row of shops' },
  { firm: 'Akshay Wind Power', a: 'a wind farm in the hills', b: 'a wind farm on the coast', n: 'a battery store' },
  { firm: 'Rajpath Highways', a: 'a toll road in the north', b: 'a toll road in the south', n: 'rest areas along the roads' },
  { firm: 'Amrai Plantations', a: 'mango orchards', b: 'cashew orchards', n: 'a nursery for young trees' },
  { firm: 'Doorsanchar Towers', a: 'towers in small towns', b: 'towers in villages', n: 'fibre lines to schools' },
] as const;
const lk = (x: number) => String(tidy(x));

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([10, 12, 14, 15]);
  const f = at(pvFactors(k, 1, 3), 0);
  const [x, y] = [rng.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), rng.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8])];
  const [a, b]: [Proposal, Proposal] = [
    { outlays: [rng.step(40, 100, 10), rng.step(20, 60, 10)], npv: rng.int(16, 45) },
    { outlays: [rng.step(20, 60, 10), rng.step(40, 100, 10)], npv: rng.int(16, 45) },
  ];
  const [a0, a1, b0, b1] = [at(a.outlays, 0), at(a.outlays, 1), at(b.outlays, 0), at(b.outlays, 1)];
  const budgets = [tidy(x * a0 + y * b0), tidy(x * a1 + y * b1)];
  if (budgets.some((v) => !Number.isInteger(v))) return null;
  const p = splitPlan([a, b], budgets);
  const [u, v] = [at(p.prices, 0), at(p.prices, 1)];
  const [un, vn] = [tidy(u * LAKH), tidy(v * LAKH)];
  if (p.unsure || Math.abs(at(p.shares, 0) - x) > 1e-9 || Math.abs(at(p.shares, 1) - y) > 1e-9 || u < 0.05 || v < 0.05 || Math.abs(u - v) < 0.03) return null;
  // Dual prices with three decimals at most, and a whole total in rupees.
  if (Math.abs(u * 1000 - Math.round(u * 1000)) > 1e-9 || Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-9) return null;
  const total = tidy(p.npv * LAKH);
  const fresh = [rng.step(10, 30, 5), rng.step(5, 25, 5)];
  const needed = tidy((at(fresh, 0) * u + at(fresh, 1) * v) * LAKH);
  const good = rng.bool();
  const own = Math.round((needed * rng.pick(good ? [1.15, 1.25] : [0.7, 0.8, 0.9])) / 10_000) * 10_000;
  const back = near((LAKH * (1 + u)) / (f + v));
  const cheap = rng.bool();
  const asked = Math.round((back + rng.pick(cheap ? [-6000, -4000] : [4000, 6000])) / 1000) * 1000;
  if (!clean(total, un, vn, needed, back) || own === needed || asked <= LAKH * 1.02) return null;
  return {
    prompt: {
      text: `${c.firm} can put money into two projects, **A** (${c.a}) and **B** (${c.b}). Any share of each can be taken up, but not more than the whole. The firm can invest ₹ ${num(at(budgets, 0))} lakh now and ₹ ${num(at(budgets, 1))} lakh in a year. Money that is not used now cannot be kept. The cost of capital is ${k}%.\n\n(a) Set up the linear programme. At the best plan both budgets are used up and neither share reaches 100%. Find the shares and the total net present value.\n(b) Find the dual prices of the two budgets. What would ₹ 1,00,000 more add in each of them?\n(c) A third project turns up: ${c.n}. It can be split as well. In full, it needs ₹ ${at(fresh, 0)} lakh now and ₹ ${at(fresh, 1)} lakh in a year, and its net present value is ${inr(own)}. Does it earn a place in the plan?\n(d) A lender offers ₹ 1,00,000 now against ${inr(asked)} in a year. The firm would have to pay this back out of the budget of that year. Should it accept?\n(e) How far can the dual prices be trusted?`,
      tables: [{ caption: 'The two projects (₹ lakh)', head: ['Project', 'Outlay now', 'Outlay in a year', 'NPV'], rows: [['A', lk(a0), lk(a1), lk(a.npv)], ['B', lk(b0), lk(b1), lk(b.npv)]] }],
    },
    conventions: [`The factor for one year is ${factorText(f)}. All net present values are in money of today, after both outlays.`, 'The loan is so small that the dual prices do not change. Ignore tax.'],
    checkpoints: [
      amount('total', 'Total net present value of the best plan, in rupees', total, 'Solve the two budget lines as equations, then weigh the two net present values with the shares.'),
      amount('now', 'NPV from ₹ 1,00,000 more now', un, 'The prices must explain the NPV of each project: outlays × prices = NPV, for A and for B.'),
      amount('next', 'NPV from ₹ 1,00,000 more in a year', vn, 'Put the first price into one of the two equations.', (o) => near(((a.npv - (a0 * (o.now ?? 0)) / LAKH) / a1) * LAKH)),
      amount('needed', 'Lowest NPV with which the third project earns a place', needed, 'Its outlays × the dual prices of their budgets.', (o) => tidy(at(fresh, 0) * (o.now ?? 0) + at(fresh, 1) * (o.next ?? 0)), 0.0005),
      amount('back', 'Highest sum that may be paid back for ₹ 1,00,000', back, 'A rupee now brings 1 plus its dual price. A rupee in a year costs its present value plus its dual price.', (o) => near((LAKH * (1 + (o.now ?? 0) / LAKH)) / (f + (o.next ?? 0) / LAKH)), 0.0002),
    ],
    answer: [
      {
        text: [
          '**(a) Linear programme and best plan**',
          'xA and xB are the shares of the projects. Figures are in ₹ lakh.',
          `- Highest value of ${lk(a.npv)}xA + ${lk(b.npv)}xB`,
          `- Budget now: ${lk(a0)}xA + ${lk(b0)}xB ≤ ${lk(at(budgets, 0))}`,
          `- Budget in a year: ${lk(a1)}xA + ${lk(b1)}xB ≤ ${lk(at(budgets, 1))}`,
          '- Each share from 0 to 1',
          `Both budgets used up: **xA = ${x}** and **xB = ${y}**.`,
          `Total: ${x} × ${lk(a.npv)} + ${y} × ${lk(b.npv)} = ₹ ${lk(p.npv)} lakh, that is **${inr(total)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Dual prices**',
          'Let u be the price of a rupee now and v that of a rupee in a year. Both projects are in the plan with a part, so the prices explain their net present values in full:',
          `- A: ${lk(a0)}u + ${lk(a1)}v = ${lk(a.npv)}`,
          `- B: ${lk(b0)}u + ${lk(b1)}v = ${lk(b.npv)}`,
          `This gives u = ${lk(u)} and v = ${lk(v)}. So ₹ 1,00,000 more adds **${inr(un)}** now and **${inr(vn)}** in a year.`,
          `Check: ${lk(at(budgets, 0))} × ${lk(u)} + ${lk(at(budgets, 1))} × ${lk(v)} = ${lk(p.npv)}.`,
        ].join('\n'),
      },
      { text: `**(c) The third project**\nIts money would earn elsewhere: ${at(fresh, 0)} lakh × ${lk(u)} + ${at(fresh, 1)} lakh × ${lk(v)} = **${inr(needed)}**.\n${good ? `Its own net present value of ${inr(own)} is higher. **It earns a place**, and the plan has to be solved again with three projects.` : `Its own net present value of ${inr(own)} is lower. **It does not earn a place**, although it is above nil.`}` },
      { text: `**(d) The loan**\n₹ 1,00,000 now brings 1,00,000 + ${num(un)} = ${inr(LAKH + un)} in money of today. Each rupee paid back costs ${factorText(f)} + ${lk(v)} = ₹ ${lk(f + v)}, since next year’s budget is short too.\nHighest sum: ${num(LAKH + un)} ÷ ${lk(f + v)} = **${inr(back)}**.\n${asked < back ? `The lender asks for ${inr(asked)}, which is less. **Accept.**` : `The lender asks for ${inr(asked)}, which is more. **Do not accept.**`} If the money came from funds that are not short in a year, up to ${inr(near((LAKH + un) / f))} could be paid back.` },
      { text: '**(e) How far the prices reach**\nThey hold for small changes of a budget, as long as both projects are in the plan with a part. Once a share reaches 100%, or falls to nil, the prices change. They also rest on projects that can be split. For whole projects the best set has to be found again for each budget.' },
    ],
    guide: [
      step(1, `Programme with an aim and two budget lines, and shares of ${x} and ${y}`),
      step(0.5, `Total of ${inr(total)}`),
      step(1, 'Two equations for the dual prices, one for each project'),
      step(1, `${inr(un)} and ${inr(vn)} for ₹ 1,00,000 more`),
      step(1, `Third project: ${inr(needed)} needed, compared with ${inr(own)}`),
      step(1, `Highest repayment ${inr(back)}, with next year’s price in it`),
      step(0.5, asked < back ? 'Clear answer: accept the loan' : 'Clear answer: do not accept the loan'),
      step(1, 'Limits of the prices: small changes, and projects that can be split'),
    ],
    watch: [
      'A net present value above nil is not enough for a place while money is short.',
      'The loan is paid back from a budget that is short too. Charge its dual price as well.',
      'The dual price comes on top of the rupee itself. A borrowed rupee brings 1 + u, not u.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a = [], b = []] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(Number));
  const [b0, b1] = [grab(s, /invest ₹ ([\d,]+) lakh now/), grab(s, /now and ₹ ([\d,]+) lakh in a year\. Money/)];
  const [n0, n1, own, asked] = [grab(s, /needs ₹ (\d+) lakh now/), grab(s, /needs ₹ \d+ lakh now and ₹ (\d+) lakh/), grab(s, /present value is ₹ ([\d,]+)\. Does/), grab(s, /against ₹ ([\d,]+) in a year/)];
  const f = Number(/one year is (0\.\d+)/.exec(s.conventions.join(' '))?.[1]);
  const det = at(a, 0) * at(b, 1) - at(a, 1) * at(b, 0);
  const [xA, xB] = [(b0 * at(b, 1) - b1 * at(b, 0)) / det, (at(a, 0) * b1 - at(a, 1) * b0) / det];
  const [u, v] = [(at(a, 2) * at(b, 1) - at(b, 2) * at(a, 1)) / det, (at(a, 0) * at(b, 2) - at(b, 0) * at(a, 2)) / det];
  const needed = (n0 * u + n1 * v) * LAKH;
  const back = near((LAKH * (1 + u)) / (f + v));
  return (
    [xA, xB, u, v].every((z) => z > 0) && xA < 1 && xB < 1 &&
    (s.answer[2]?.text ?? '').includes(own > needed ? '**It earns a place**' : '**It does not earn a place**') &&
    (s.answer[3]?.text ?? '').includes(asked < back ? '**Accept.**' : '**Do not accept.**') &&
    agrees(s, { total: sum([xA * at(a, 2), xB * at(b, 2)]) * LAKH, now: u * LAKH, next: v * LAKH, needed, back })
  );
}

export const pricesUnit = unitsFor('V05')(3, 'What is one more rupee worth?', 'A linear programme over two budgets, its dual prices, a new project and a loan', { build: patient(build, 3000), verify });
