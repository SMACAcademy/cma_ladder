/** V02.d3: a sum to be put to work. A plan with a high IRR on a part of it against one with a lower rate on all of it. */
import { ratesOfReturn, yearlyRate } from '@/engine/investment/rates';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { who: 'The Vasanta School Trust', got: 'has been left', a: 'a printing shop for exam papers', b: 'a plot that a builder will buy back' },
  { who: 'Lakshya Weavers’ Society', got: 'has received a grant of', a: 'a dye house for its members', b: 'a store that an exporter will take over' },
  { who: 'The Prayag Boat Club', got: 'has saved', a: 'a fleet of paddle boats', b: 'a pier that the town will take over' },
  { who: 'Karuna Clinics', got: 'has been given', a: 'an X-ray van', b: 'a flat that a doctor will buy later' },
] as const;
const p1 = (x: number) => `${toDecimals(x, 1)}%`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const n = rng.pick([3, 4]);
  const u = rng.pick([6, 7, 8]);
  const g = 1 + u / 100;
  const all = rng.step(20, 60, 2) * 1_00_000;
  const cost = Math.round((all * rng.pick([0.4, 0.5, 0.6])) / 1_00_000) * 1_00_000;
  const flow = Math.round((cost * rng.pick(n === 3 ? [0.5, 0.52, 0.55, 0.58] : [0.4, 0.42, 0.45, 0.48])) / 10_000) * 10_000;
  const back = Math.round((all * (1 + rng.pick([11, 12, 13, 14]) / 100) ** n) / 10_000) * 10_000;
  const irr = ratesOfReturn([-cost, ...Array.from({ length: n }, () => flow)])[0] ?? 0;
  const rb = yearlyRate(all, back, n);
  const powers = Array.from({ length: n }, (_, i) => g ** (n - 1 - i));
  const grownFlows = near(flow * powers.reduce((a, b) => a + b, 0));
  const rest = near((all - cost) * g ** n);
  const w = grownFlows + rest;
  const gap = back - w;
  const price = near(cost - gap / g ** n);
  if (Math.abs(gap) < 0.015 * all || price <= 0 || irr - rb < 4) return null;
  const second = gap > 0;
  const text = (x: number, d = 4) => toDecimals(x, d);
  return {
    prompt: {
      text: `${c.who} ${c.got} ${inr(all)} and will need the money again in ${n} years. It may put it into **one** of two plans. Whatever is not in the plan, and whatever comes back early, lies in a deposit at ${u}% a year.\n- **Plan A**, ${c.a}: costs ${inr(cost)} today and brings ${inr(flow)} at the end of each of ${n} years. Its IRR is ${p1(irr)}.\n- **Plan B**, ${c.b}: costs the whole ${inr(all)} today and brings ${inr(back)} at the end of year ${n}, with nothing in between. Its IRR is ${p1(rb)}.\n\nA member says: “With plan A our money grows by ${p1(irr)} a year.”\n\n(a) How much will there be at the end of year ${n} with each plan, deposit included?\n(b) At which yearly rate does the whole sum grow with each plan?\n(c) Give two reasons why plan A does not let the whole sum grow by ${p1(irr)}.\n(d) At which price of plan A would both plans leave the same sum?\n(e) What do you advise?`,
    },
    conventions: ['Deposits earn interest once a year. Ignore tax.', 'Do not round the powers of the deposit rate. Work to the nearest rupee.'],
    checkpoints: [
      amount('flows', 'Receipts of plan A with their interest', grownFlows, 'Each receipt lies in the deposit until the last year. The last one earns nothing.'),
      amount('rest', 'The money that plan A does not need, with its interest', rest, `It lies in the deposit for all the years.`),
      amount('sumA', 'Sum at the end with plan A', w, 'Receipts and unused money together.', (own) => (own.flows ?? 0) + (own.rest ?? 0)),
      amount('price', 'Price of plan A at which both are equal', price, 'Take the difference of the final sums to today, at the rate of the deposit.', (own) => near(cost - (back - (own.sumA ?? 0)) / g ** n), 0.0005),
    ],
    answer: [
      {
        text: '**(a) Sum at the end**',
        tables: [{
          head: ['Line', 'Working', 'Plan A (₹)', 'Plan B (₹)'],
          rows: [
            ['Receipts with interest', `${num(flow)} × ${text(powers.reduce((a, b) => a + b, 0))}`, num(grownFlows), num(back)],
            ['Money not needed', `${num(all - cost)} × ${text(g ** n)}`, num(rest), '—'],
            ['**Sum at the end**', '', `**${num(w)}**`, `**${num(back)}**`],
          ],
        }],
      },
      { text: `The factor for the receipts is ${powers.map((x, i) => (i === n - 1 ? '1' : text(x))).join(' + ')} = ${text(powers.reduce((a, b) => a + b, 0))}. Plan ${second ? 'B' : 'A'} leaves ${inr(Math.abs(gap))} more.` },
      { text: `**(b) Growth of the whole sum**\nPlan A: ${num(w)} ÷ ${num(all)} = ${text(w / all)}, and the ${n === 3 ? 'third' : 'fourth'} root gives ${p1(yearlyRate(all, w, n))} a year.\nPlan B: ${num(back)} ÷ ${num(all)} = ${text(back / all)}, or ${p1(rb)} a year. This is its IRR, as nothing comes back early and nothing is left over.` },
      { text: `**(c) Why not ${p1(irr)}**\n1. **Size:** only ${inr(cost)} of the ${inr(all)} is in plan A. The other ${inr(all - cost)} earns ${u}% from the first day.\n2. **Early cash:** each year ${inr(flow)} comes back and then earns ${u}% as well. The ${p1(irr)} is earned only on what is still in the plan.` },
      { text: `**(d) Price at which both are equal**\nEach rupee less in the price lies in the deposit for ${n} years and grows to ${text(g ** n)}. The ${second ? 'gap' : 'lead'} of ${inr(Math.abs(gap))} is worth ${num(Math.abs(gap))} ÷ ${text(g ** n)} = ${inr(near(Math.abs(gap) / g ** n))} today.\nPrice: ${num(cost)} ${second ? '−' : '+'} ${num(near(Math.abs(gap) / g ** n))} = **${inr(price)}**.` },
      {
        text: [
          '**(e) Advice**',
          second
            ? `**Take plan B.** It leaves ${inr(gap)} more after ${n} years, though its rate is lower. Plan A would be the better one only at a price below ${inr(price)}, or if more such plans could be found for the rest of the money.`
            : `**Take plan A.** It leaves ${inr(-gap)} more after ${n} years, even with much of the money in the deposit. It would stay ahead up to a price of ${inr(price)}. Still, the money grows by ${p1(yearlyRate(all, w, n))} a year and not by ${p1(irr)}, and the member should know this.`,
          `The plans also differ in risk. Plan B hangs on one buyer and one payment in year ${n}, while plan A pays back a part each year. ${second ? `A written promise from the buyer is worth asking for before all of the money goes into one plan.` : `This speaks for plan A as well.`}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Receipts of plan A with interest: ${inr(grownFlows)}`),
      step(1, `Unused money with interest, and ${inr(w)} in all`),
      step(1, `Growth of the whole sum: ${p1(yearlyRate(all, w, n))} with plan A and ${p1(rb)} with plan B`),
      step(1, 'Reason one: only a part of the money is in plan A'),
      step(1, 'Reason two: cash that comes back early earns the rate of the deposit'),
      step(1, `Both are equal at a price of ${inr(price)}`),
      step(1, `Clear advice for plan ${second ? 'B' : 'A'}, with the risk of the single buyer weighed`),
    ],
    watch: [
      'The last receipt comes on the last day. It earns no interest.',
      'Compare the same sum over the same years. The money that plan A does not need belongs in the comparison.',
      'The IRR of plan A is no mistake. It is the rate on another sum.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [all, u, cost, flow, n, back] = [/₹ ([\d,]+) and will need/, /deposit at (\d+)%/, /costs ₹ ([\d,]+) today and brings/, /and brings ₹ ([\d,]+) at the end of each/, /each of (\d) years/, /today and brings ₹ ([\d,]+) at the end of year/].map((r) => grab(s, r)) as [number, number, number, number, number, number];
  // The deposit, year by year.
  const deposit = (start: number, yearly: number) => { let d = start; for (let i = 0; i < n; i++) d = d * (1 + u / 100) + yearly; return d; };
  const w = deposit(all - cost, flow);
  const price = s.checkpoints.find((c) => c.id === 'price')?.value ?? 0;
  return Math.abs(deposit(all - price, flow) - back) < 3 && (s.answer[5]?.text ?? '').includes(back > w ? '**Take plan B.**' : '**Take plan A.**')
    && agrees(s, { flows: near(deposit(0, flow)), rest: near(deposit(all - cost, 0)), sumA: near(deposit(0, flow)) + near(deposit(all - cost, 0)), price: near(cost - (back - near(deposit(0, flow)) - near(deposit(all - cost, 0))) / (1 + u / 100) ** n) });
}

export const legacyUnit = unitsFor('V02')(3, 'A high rate on a part of the money', 'Final sums with the deposit, growth of the whole sum, why the IRR is not reached, the price at which both are equal, and advice', { build: patient(build, 300), verify });
