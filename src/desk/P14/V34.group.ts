/** V34.d3: a group with two divisions, idle cash and debt. The hidden beta of one division, two hurdle rates, and what one rate for all would do. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { LAKH, amount, bare, dec, near, patient, rate, tidy } from './V34.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const GROUPS = [
  { group: 'Sahyadri Group', a: 'flour mills', b: 'adventure parks', planA: 'a second mill', planB: 'a snow park' },
  { group: 'Narmada Group', a: 'soap', b: 'fashion shops', planA: 'a new soap plant', planB: 'ten more shops' },
  { group: 'Kaveri Group', a: 'medicines', b: 'aircraft parts', planA: 'a line for tablets', planB: 'a new forge' },
  { group: 'Chambal Group', a: 'water supply', b: 'luxury hotels', planA: 'a new pumping station', planB: 'a hotel by the sea' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(GROUPS);
  const [f, p] = [rng.pick([5, 6, 7]), rng.pick([6, 7, 8])];
  const t = rng.pick([20, 25]);
  const k = 1 - t / 100;
  const [va, vb, cash, d] = [rng.step(200, 500, 50), rng.step(200, 500, 50), rng.step(40, 120, 20), rng.step(100, 300, 20)];
  const e = tidy(va + vb + cash - d * k);
  const [ba, bb] = [rng.pick([0.4, 0.5, 0.6, 0.7]), rng.pick([1.1, 1.2, 1.3, 1.4, 1.5, 1.6])];
  const be = tidy((va * ba + vb * bb) / e);
  const whole = tidy((be * e) / (e + d * k));
  const [ra, rb, one] = [tidy(f + ba * p), tidy(f + bb * p), tidy(f + be * p)];
  const [oa, ob] = [rng.step(20, 80, 10) * LAKH, rng.step(20, 80, 10) * LAKH];
  const [pa, pb] = [tidy(ra + rng.pick([-1, 0.5, 1, 1.5, 2])), tidy(rb + rng.pick([-2, -1.5, -1, -0.5, 1]))];
  const plans = [{ o: oa, need: ra, get: pa, name: c.planA }, { o: ob, need: rb, get: pb, name: c.planB }].map((x) => {
    const [ask, brings] = [tidy((x.o * x.need) / 100), tidy((x.o * x.get) / 100)];
    return { ...x, ask, brings, extra: tidy(brings - ask), good: brings > ask, seen: x.get > one };
  }) as [Row, Row];
  const [A, B] = plans;
  const harm = tidy(plans.filter((x) => x.good !== x.seen).reduce((s, x) => s + Math.abs(x.extra), 0));
  if (!clean(e, A.ask, B.ask, A.brings, B.brings, harm) || harm === 0 || !clean(be * 1000) || plans.some((x) => Math.abs(x.get - one) < 0.3) || !clean(ra * 100, rb * 100, one * 100)) return null;
  const verdict = (x: Row) => (x.good ? 'accept' : 'refuse');
  return {
    prompt: {
      text: `The ${c.group} works in ${c.a} and in ${c.b}. Valued as if there were no debt, the business in ${c.a} is worth ₹ ${va} crore and that in ${c.b} ₹ ${vb} crore. The group also holds ₹ ${cash} crore of idle cash in treasury bills. It owes ₹ ${d} crore for good. Its shares are worth ₹ ${e} crore and have a beta of ${be}. Debt-free listed firms in ${c.a} have a beta of ${ba}. The tax rate is ${t}%, the risk-free rate ${f}%, and the market premium ${p} points.\n\nTwo plans are on the table, both paid for with equity alone. For ${c.planA}, ${inr(oa)} brings ${inr(A.brings)} a year after tax for good. For ${c.planB}, ${inr(ob)} brings ${inr(B.brings)} a year after tax for good. The board asks the same of each plan: what the shares of the group must return.\n\n(a) Find the asset beta of the whole group, and from it that of the business in ${c.b}.\n(b) Find the return that each plan must earn, in percent and in rupees a year.\n(c) How much more or less does each plan bring than it must?\n(d) How does the board decide with its single rate, and what does this cost the shareholders each year?\n(e) Advise the board on its rule.`,
    },
    conventions: ['Debt and cash carry no market risk, so both have a beta of 0.', 'Debt counts with debt × (1 − tax rate). Equity plus this sum is equal to the value of all assets as if there were no debt.'],
    checkpoints: [
      amount('needA', `Sum that must be earned in a year: ${c.planA}`, A.ask, `Use the beta of listed firms in ${c.a}.`),
      amount('needB', `Sum that must be earned in a year: ${c.planB}`, B.ask, 'Asset beta of the group first. Then take out the other business and the cash.'),
      amount('extraA', `Yearly result against that sum, without its sign: ${c.planA}`, Math.abs(A.extra), 'Set the yearly result beside the sum of (b).', (o) => Math.abs(A.brings - (o.needA ?? 0))),
      amount('extraB', `Yearly result against that sum, without its sign: ${c.planB}`, Math.abs(B.extra), 'Set the yearly result beside the sum of (b).', (o) => Math.abs(B.brings - (o.needB ?? 0))),
      amount('harm', 'Cost of the wrong decisions to shareholders in a year', harm, 'Add up the gains that are missed and the losses that are taken on.', (o) => (A.good !== A.seen ? (o.extraA ?? 0) : 0) + (B.good !== B.seen ? (o.extraB ?? 0) : 0)),
    ],
    answer: [
      { text: `**(a) Asset betas**\nDebt after tax: ${d} × ${bare(k)} = ${bare(d * k)}. Assets in all: ${e} + ${bare(d * k)} = ${bare(e + d * k)}.\nAsset beta of the group: ${be} × ${e} ÷ ${bare(e + d * k)} = **${bare(whole)}**.\nThis is the average of three parts: ${va} × ${ba} + ${vb} × beta + ${cash} × 0 = ${be} × ${e} = ${bare(be * e)}.\nBeta of ${c.b}: (${bare(be * e)} − ${bare(va * ba)}) ÷ ${vb} = **${bare(bb)}**.` },
      { text: `**(b) What each plan must earn**\n${cap(c.planA)}: ${f}% + ${ba} × ${p}% = ${rate(ra)}. On ${inr(oa)} this is **${inr(A.ask)}** a year.\n${cap(c.planB)}: ${f}% + ${bare(bb)} × ${p}% = ${rate(rb)}. On ${inr(ob)} this is **${inr(B.ask)}** a year.` },
      { text: `**(c) More or less than that**\n${cap(c.planA)}: ${inr(A.brings)}, which is ${inr(Math.abs(A.extra))} **${A.good ? 'more' : 'less'}**.\n${cap(c.planB)}: ${inr(B.brings)}, which is ${inr(Math.abs(B.extra))} **${B.good ? 'more' : 'less'}**.` },
      {
        text: `**(d) One rate for all**\nThe board asks ${f}% + ${be} × ${p}% = ${rate(one)} of each plan.`,
        tables: [{ caption: 'Decisions compared', head: ['Plan', 'Return', 'Right rate', 'Right decision', `At ${rate(one)}`], rows: plans.map((x) => [cap(x.name), rate(x.get), rate(x.need), verdict(x), x.seen ? 'accept' : 'refuse']) }],
      },
      { text: `${plans.filter((x) => x.good !== x.seen).map((x) => (x.good ? `The board turns down ${x.name} and misses ${inr(x.extra)} a year.` : `The board takes ${x.name} and falls ${inr(-x.extra)} a year short.`)).join(' ')} Cost of the rule: **${inr(harm)}** a year.` },
      { text: `**(e) Advice**\n**Give up the single rate.** The equity beta of ${be} mixes two trades, cash and debt, and fits neither plan. Use ${rate(ra)} for ${c.a} and ${rate(rb)} for ${c.b}, as long as plans are paid for with equity. If a plan carries debt, put its own mix into beta and use an average rate.\nSo ${verdict(A)} ${c.planA} and ${verdict(B)} ${c.planB}. With one rate, a group builds too much in its risky trade and too little in its safe one over the years.\nThe values of the two businesses are estimates, so the beta of ${c.b} should be tested against listed firms of that trade.` },
    ],
    guide: [
      step(1, `Asset beta of ${bare(whole)} for the group, with debt after tax`),
      step(1, `Beta of ${bare(bb)} for ${c.b}, with cash at 0`),
      step(1, `Rates of ${rate(ra)} and ${rate(rb)}, or ${inr(A.ask)} and ${inr(B.ask)}`),
      step(1, `Differences of ${inr(Math.abs(A.extra))} and ${inr(Math.abs(B.extra))}, each with its direction`),
      step(1, `Single rate of ${rate(one)} and the decisions that it leads to`),
      step(1, `Yearly cost of ${inr(harm)}`),
      step(1, 'Advice: a rate for each trade, and a decision on both plans'),
    ],
    watch: [
      'Clear the equity beta of debt before you split the group.',
      'Do not forget the cash. It is a third part, with a beta of 0.',
      'A plan can be right although it returns less than the shares of the group.',
    ],
  };
}
interface Row { o: number; need: number; get: number; name: string; ask: number; brings: number; extra: number; good: boolean; seen: boolean }
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function verify(s: DeskSheet): boolean {
  const [va, vb, e, be, ba] = [dec(s, /is worth ₹ (\d+) crore/), dec(s, /and that in [a-z ]+ ₹ (\d+) crore/), dec(s, /shares are worth ₹ (\d+) crore/), dec(s, /crore and have a beta of (\d(?:\.\d+)?)\./), dec(s, /firms in [a-z ]+ have a beta of (\d(?:\.\d+)?)\./)];
  const [cash, d, t, f, p] = [dec(s, /holds ₹ (\d+) crore/), dec(s, /owes ₹ (\d+) crore/), dec(s, /tax rate is (\d+)%/) / 100, dec(s, /risk-free rate (\d+)%/), dec(s, /premium (\d+) points/)];
  const rows = [...s.prompt.text.matchAll(/For [a-z ]+, ₹ ([\d,]+) brings ₹ ([\d,]+) a year/g)].map((m) => [Number(m[1]?.replace(/,/g, '')), Number(m[2]?.replace(/,/g, ''))] as const);
  // All market risk in rupees sits in the shares.
  const bb = (be * e - va * ba) / vb;
  const [ka, kb, one] = [ba, bb, be].map((b) => (f + b * p) / 100) as [number, number, number];
  const [[oa, ga], [ob, gb]] = rows as unknown as [readonly [number, number], readonly [number, number]];
  const [xa, xb] = [ga - oa * ka, gb - ob * kb];
  const lost = (x: number, g: number, o: number) => (x > 0 !== g > o * one ? Math.abs(x) : 0);
  const last = s.answer[s.answer.length - 1]?.text ?? '';
  return Math.abs(e + d * (1 - t) - va - vb - cash) < 1e-9 && new RegExp(`So ${xa > 0 ? 'accept' : 'refuse'} .* and ${xb > 0 ? 'accept' : 'refuse'} `).test(last)
    && agrees(s, { needA: near(oa * ka), needB: near(ob * kb), extraA: near(Math.abs(xa)), extraB: near(Math.abs(xb)), harm: near(lost(xa, ga, oa) + lost(xb, gb, ob)) });
}

export const groupUnit = unitsFor('V34')(3, 'Two divisions, idle cash and one rate for all', 'The hidden beta of a division, the return that each plan must earn, and the cost of a single hurdle rate', { build: patient(build, 3000), verify });
