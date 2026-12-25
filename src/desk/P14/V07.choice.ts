/** V07.d1: a whole question. Two plans judged by certainty equivalents and by rates from a scale of risk, the link between the two, and advice. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { statement } from '../P08/C22.kit';
import { amount, patient } from '../P16/K16.kit';
import { LAKH, at, d2, d3, dot, f3, readNum, safeWhole, signed, tidy, upTo } from './V07.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Nilgiri Trout Farms', a: 'new ponds for the usual buyers', b: 'a smokehouse', deal: 'a hotel chain has signed to take the smoked fish of years 3 and 4 at a fixed price' },
  { firm: 'Tapti Bus Bodies', a: 'a second paint shop for buses', b: 'a line for ambulances', deal: 'a state health service has ordered the ambulances of years 3 and 4 at a fixed price' },
  { firm: 'Madhuban Honey', a: 'more hives of the usual kind', b: 'a plant for beeswax creams', deal: 'a chain of chemists has signed for the creams of years 3 and 4 at a fixed price' },
  { firm: 'Tantuvaya Looms', a: 'faster looms for the usual cloth', b: 'a line for hospital linen', deal: 'a group of hospitals has ordered the linen of years 3 and 4 at a fixed price' },
  { firm: 'Shivalik Pines', a: 'a second saw for the usual planks', b: 'a works for wooden houses', deal: 'a builder of holiday homes has ordered the houses of years 3 and 4 at a fixed price' },
  { firm: 'Dhauli Stone Works', a: 'a larger yard for the usual slabs', b: 'a works for stone lamps', deal: 'an exporter has signed for the lamps of years 3 and 4 at a fixed price' },
] as const;
const YEARS = upTo(4);
const band = (cv: number) => (cv <= 0.25 ? 0 : cv <= 0.5 ? 1 : 2);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rf = rng.int(5, 8);
  const low = rf + rng.int(4, 6);
  const ks = [low, low + 3, low + 3 + rng.int(3, 5)];
  const outlay = rng.int(24, 60) * LAKH;
  const plan = (cv: number, cs: number[]) => {
    const flow = Math.round((outlay * (0.36 + 0.01 * rng.int(0, 12))) / LAKH) * LAKH;
    return { flow, cv, sd: tidy(flow * cv), cs, k: at(ks, band(cv)) };
  };
  const first = rng.pick([0.95, 0.94, 0.92]);
  const start = rng.pick([0.85, 0.84, 0.82, 0.8]);
  const secured = rng.pick([0.88, 0.9, 0.92]);
  const A = plan(rng.pick([0.2, 0.3, 0.35, 0.4]), YEARS.map((n) => tidy(first - (n - 1) * 0.05)));
  const B = plan(rng.pick([0.4, 0.45, 0.6, 0.65]), [start, tidy(start - 0.05), secured, secured]);
  if (A.k >= B.k || A.flow === B.flow) return null;
  const free = YEARS.map((n) => f3(rf, n));
  const risky = (k: number) => YEARS.map((n) => f3(k, n));
  const work = [A, B].map((p) => {
    const sure = p.cs.map((x) => tidy(x * p.flow));
    const sum = tidy(risky(p.k).reduce((a, x) => a + x, 0));
    return { ...p, sure, sum, pvSure: dot(sure, free), pvRate: tidy(p.flow * sum) };
  });
  const [a, b] = [at(work, 0), at(work, 1)];
  const [leadSure, leadRate] = [tidy(a.pvSure - b.pvSure), tidy(a.pvRate - b.pvRate)];
  const best = leadSure > 0 ? a : b;
  const [differ, isB] = [leadSure > 0 !== leadRate > 0, best === b];
  if (rng.pick([true, false, false]) !== differ || (!differ && isB !== rng.pick([true, false]))) return null;
  // With opposite orders, only the contract of plan B can explain the gap.
  if (differ && !isB) return null;
  if (Math.min(Math.abs(leadSure), Math.abs(leadRate)) < 0.8 * LAKH || best.pvSure - outlay < 0.8 * LAKH || [a, b].some((p) => Math.abs(p.pvSure - outlay) < 30000 || Math.abs(p.pvRate - outlay) < 30000 || Math.abs(p.pvRate - outlay) > 0.35 * outlay || Math.abs(p.pvSure - outlay) > 0.35 * outlay)) return null;
  const match = risky(b.k).map((x, i) => x / at(free, i));
  if (!match.every((x) => safeWhole(100 * x)) || match.some((x, i) => Math.abs(x - at(b.cs, i)) < 0.012)) return null;
  const m4 = Math.round(100 * at(match, 3));
  if (!clean(a.pvSure, b.pvSure, a.pvRate, b.pvRate, Math.abs(leadSure), Math.abs(leadRate))) return null;
  const more = YEARS.filter((_, i) => at(b.cs, i) > at(match, i));
  const less = YEARS.filter((n) => !more.includes(n));
  const years = (xs: number[]) => (xs.length === 1 ? `year ${xs[0]}` : `years ${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  if (!more.includes(4) || !more.includes(3)) return null;
  const name = (p: typeof a) => (p === a ? 'Plan A' : 'Plan B');
  const rateBest = leadRate > 0 ? a : b;
  const npv = (p: typeof a) => ({ sure: tidy(p.pvSure - outlay), rate: tidy(p.pvRate - outlay) });
  const verdict = (x: number) => (x > 0 ? 'accept' : 'reject');
/** 'accept both plans', or what becomes of each. */
const both = (a: number, b: number) => (verdict(a) === verdict(b) ? `${verdict(a)} both plans` : `${verdict(a)} Plan A and ${verdict(b)} Plan B`);
  return {
    prompt: {
      text: `${c.firm} has money for one of two plans. Each costs ${inr(outlay)} now and runs for four years.\n- **Plan A:** ${c.a}.\n- **Plan B:** ${c.b}. Here ${c.deal}. How the plan will do in years 1 and 2 is open.\n\nThe expected flow is the same in each year: ${inr(a.flow)} for Plan A and ${inr(b.flow)} for Plan B. The standard deviation of a yearly flow, taken over all years, is ${inr(a.sd)} for Plan A and ${inr(b.sd)} for Plan B.\n\nThe board has set certainty equivalent coefficients. The risk-free rate is ${rf}%. The finance team would rather use a scale of rates: ${ks[0]}% for a coefficient of variation up to 0.25, ${ks[1]}% above 0.25 and up to 0.50, and ${ks[2]}% above 0.50.\n\n(a) Find the NPV of both plans by certainty equivalents.\n(b) Find the rate of each plan from the scale, and its NPV at this rate.\n(c) Which coefficients would match the rate of Plan B? Compare them with those of the board.\n(d) Advise the board, with reasons.`,
      tables: [
        { caption: 'Certainty equivalent coefficients', head: ['Plan', 'Year 1', 'Year 2', 'Year 3', 'Year 4'], rows: [['A', ...a.cs.map(d2)], ['B', ...b.cs.map(d2)]] },
        { caption: 'Factors', head: ['Rate a year', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Sum'], rows: [rf, ...ks].map((k) => [`${k}%`, ...risky(k).map(d3), d3(tidy(risky(k).reduce((x, y) => x + y, 0)))]) },
      ],
    },
    conventions: ['Each flow comes at the end of its year. The outlay is paid now and is certain.', 'Give the coefficients in (c) to two decimal places.'],
    checkpoints: [
      amount('sureA', 'Plan A: present value of the sure flows', a.pvSure, `Expected flow × coefficient × factor at ${rf}%, year by year.`),
      amount('sureB', 'Plan B: present value of the sure flows', b.pvSure, 'The same way, with the coefficients of Plan B.'),
      amount('rateA', 'Plan A: present value at its rate from the scale', a.pvRate, 'Standard deviation ÷ expected flow gives the coefficient of variation. It picks the rate. Then multiply the full flow by the sum of the factors.'),
      amount('rateB', 'Plan B: present value at its rate from the scale', b.pvRate, 'The same way for Plan B. Do not cut the flow here.'),
      amount('lead', 'Lead of the better plan by certainty equivalents', Math.abs(leadSure), 'The outlays are equal, so compare the two present values.', (own) => Math.abs((own.sureA ?? 0) - (own.sureB ?? 0))),
      amount('order', 'Lead of the better plan by the rates of the scale', Math.abs(leadRate), 'Compare the present values at the two rates. The other plan may be ahead here.', (own) => Math.abs((own.rateA ?? 0) - (own.rateB ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Certainty equivalents**\nSure flow = expected flow × coefficient.',
        tables: [
          { caption: `Sure flows and their worth today at ${rf}% (₹)`, head: ['Year', 'Sure flow of A', 'Today', 'Sure flow of B', 'Today'], rows: [
            ...YEARS.map((n, i) => [String(n), num(at(a.sure, i)), num(tidy(at(a.sure, i) * at(free, i))), num(at(b.sure, i)), num(tidy(at(b.sure, i) * at(free, i)))]),
            ['**Present value**', '', `**${num(a.pvSure)}**`, '', `**${num(b.pvSure)}**`],
            ['Less: Outlay', '', num(outlay), '', num(outlay)],
            ['**NPV**', '', `**${signed(npv(a).sure).replace('₹ ', '')}**`, '', `**${signed(npv(b).sure).replace('₹ ', '')}**`],
          ] },
        ],
      },
      { text: `${name(best)} leads by **${inr(Math.abs(leadSure))}**.` },
      {
        text: `**(b) Rates from the scale**\nPlan A: ${num(a.sd)} ÷ ${num(a.flow)} = ${d2(a.cv)}, so ${a.k}%. Plan B: ${num(b.sd)} ÷ ${num(b.flow)} = ${d2(b.cv)}, so ${b.k}%.`,
        tables: [statement('Full expected flows (₹)', ['Plan A', 'Plan B'], [['Expected flow of a year', a.flow, b.flow], ['Sum of the factors', d3(a.sum), d3(b.sum)], ['**Present value**', a.pvRate, b.pvRate], ['Less: Outlay', outlay, outlay], ['**NPV**', npv(a).rate, npv(b).rate]])],
      },
      { text: `By this method ${name(rateBest)} leads by ${inr(Math.abs(leadRate))}. ${differ ? '**The two methods put the plans in a different order.**' : 'Both methods put the plans in the same order.'}\nBy the sign of the NPV alone, certainty equivalents would ${both(npv(a).sure, npv(b).sure)}. The rates of the scale would ${both(npv(a).rate, npv(b).rate)}.` },
      {
        text: `**(c) Matching coefficients for Plan B**\nFactor at ${b.k}% ÷ factor at ${rf}%.`,
        tables: [{ caption: `What ${b.k}% says, and what the board says`, head: ['Year', 'Matching', 'Board'], rows: YEARS.map((n, i) => [String(n), `${d3(at(risky(b.k), i))} ÷ ${d3(at(free, i))} = ${d2(at(match, i))}`, d2(at(b.cs, i))]) }],
      },
      { text: `The matching coefficient of year 4 is ${d2(at(match, 3))}, or **${m4}%**. The board trusts ${years(more)} more than the rate does${less.length ? `, and ${years(less)} less` : ''}. One rate lets the risk grow evenly from year to year. Here much of the doubt ends after year 2, since ${c.deal}.` },
      {
        text: [
          '**(d) Advice**',
          isB
            ? `**Choose Plan B.** By certainty equivalents its NPV is ${inr(npv(b).sure)}, against ${signed(npv(a).sure)} for Plan A.`
            : `**Choose Plan A.** Its NPV is ${inr(npv(a).sure)} by certainty equivalents, against ${signed(npv(b).sure)} for Plan B. The other method points the same way.`,
          differ
            ? `The scale prefers Plan A, but its ${b.k}% charges years 3 and 4 for a doubt that the contract has removed. The coefficients follow the facts of the case, so they deserve more weight.`
            : `The size of the gap depends on the method: ${inr(Math.abs(leadSure))} or ${inr(Math.abs(leadRate))}. The choice does not.`,
          isB ? 'Before the money is spent, the contract must be read with care: how sure is the buyer to pay, and can the buyer cancel?' : 'The contract makes Plan B safer in years 3 and 4, but it does not bring in enough to beat Plan A.',
          'The coefficients are the judgement of this board. It should know at which values the choice would change.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Sure flows of Plan A at ${rf}%: present value ${inr(a.pvSure)}`),
      step(1, `Sure flows of Plan B at ${rf}%: present value ${inr(b.pvSure)}`),
      step(0.5, `Coefficients of variation ${d2(a.cv)} and ${d2(b.cv)}, with the rates ${a.k}% and ${b.k}%`),
      step(1, `Full flows at these rates: present values ${inr(a.pvRate)} and ${inr(b.pvRate)}`),
      step(1, 'Matching coefficients: factor at the high rate ÷ factor at the risk-free rate'),
      step(1, 'Comparison with the board: one rate assumes that risk grows evenly, the contract ends part of it'),
      step(1, `Clear choice of ${name(best)}, with its NPV`),
      step(0.5, 'A condition or limit, such as the terms of the contract or the judgement in the coefficients'),
    ],
    watch: [
      `Sure flows go with ${rf}%. Expected flows go with the rate of the scale. Never mix the two.`,
      'The coefficient of variation is standard deviation ÷ expected flow, not the other way round.',
      'A coefficient above the matching one means that the board trusts this year more than the rate does.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cs, fs] = [s.prompt.tables?.[0]?.rows ?? [], s.prompt.tables?.[1]?.rows ?? []];
  const money = (s.prompt.text.match(/₹ [\d,]+\d/g) ?? []).map(readNum);
  const [outlay = NaN, fa = NaN, fb = NaN, sa = NaN, sb = NaN] = money;
  const row = (i: number) => (fs[i] ?? []).slice(1, 5).map(Number);
  const line = (cv: number) => (cv > 0.5 ? 3 : cv > 0.25 ? 2 : 1);
  const sure = (i: number, f: number) => (cs[i] ?? []).slice(1).reduce((t, x, y) => t + Number(x) * f * at(row(0), y), 0);
  const plain = (f: number, sd: number) => row(line(tidy(sd / f))).reduce((t, x) => t + x * f, 0);
  const [A, B] = [sure(0, fa), sure(1, fb)];
  const advice = s.answer[s.answer.length - 1]?.text ?? '';
  const [RA, RB] = [plain(fa, sa), plain(fb, sb)];
  const last = Math.round((100 * at(row(line(tidy(sb / fb))), 3)) / at(row(0), 3));
  return Math.max(A, B) > outlay && advice.includes(A > B ? '**Choose Plan A.**' : '**Choose Plan B.**') && s.answer.some((p) => p.text.includes(`or **${last}%**`)) && agrees(s, { sureA: tidy(A), sureB: tidy(B), rateA: tidy(RA), rateB: tidy(RB), lead: tidy(Math.abs(A - B)), order: tidy(Math.abs(RA - RB)) });
}

export const choiceUnit = wholeQuestion(unitsFor('V07')(1, 'Two plans, two ways to allow for risk', 'NPV by certainty equivalents and by rates from a scale of risk, matching coefficients, and advice', { build: patient(build, 3000), verify }));
