/** V07.d2: a group without debt and two trades. A beta for each trade, a plan in each, and what one rate for the whole group would do. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, statement } from '../P08/C22.kit';
import { amount, patient } from '../P16/K16.kit';
import { LAKH, d2, d3, readNum, tidy } from './V07.shared';
import { annuityFactor } from '@/engine/finance/investment';
import { otherBeta } from '@/engine/investment/riskMethods';
import { agrees, clean, inr, step, unitsFor } from './kit';

/** Safe trade first. */
const CASTS = [
  { firm: 'Aravali Group', safe: 'cold stores', risky: 'theme parks', p: 'a cold store for apples', q: 'a water park' },
  { firm: 'Kosi Group', safe: 'city water supply', risky: 'sports cars', p: 'a new water main', q: 'an electric sports car' },
  { firm: 'Vindhya Group', safe: 'school meals', risky: 'jewellery', p: 'a kitchen for forty schools', q: 'a brand of gold rings' },
  { firm: 'Pamba Group', safe: 'pharmacies', risky: 'cruise boats', p: 'eight more pharmacies', q: 'a second cruise boat' },
  { firm: 'Saptarishi Group', safe: 'power lines', risky: 'mountain hotels', p: 'a line to three valleys', q: 'a hotel near a ski slope' },
  { firm: 'Mahi Group', safe: 'cooking gas', risky: 'film studios', p: 'a store for gas bottles', q: 'a studio for action films' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const premium = rng.pick([5, 8, 10]);
  const rf = rng.int(5, 8);
  const by = premium === 8 ? 2 : 1;
  const [ks, kr] = [rf + by * rng.int(Math.ceil((0.4 * premium) / by), Math.floor((0.8 * premium) / by)), rf + by * rng.int(Math.ceil((1.4 * premium) / by), Math.floor((2 * premium) / by))];
  const w = rng.pick([0.4, 0.5, 0.6, 0.7]);
  const kg = tidy(w * ks + (1 - w) * kr);
  if (!Number.isInteger(kg)) return null;
  const beta = (k: number) => tidy((k - rf) / premium);
  const [bs, br, bg] = [beta(ks), beta(kr), beta(kg)];
  if ([bs, br, bg].some((b) => tidy(b * 100) % 1 !== 0)) return null;
  const knowSafe = rng.pick([true, false]);
  const n = rng.int(5, 8);
  const plan = () => ({ cost: rng.int(30, 90) * LAKH, flow: rng.int(8, 30) * LAKH });
  const [P, Q] = [plan(), plan()];
  const a = (k: number) => annuityFactor(k, n, 3);
  const npv = (x: typeof P, k: number) => tidy(x.flow * a(k) - x.cost);
  const [pOwn, qOwn, pGroup, qGroup] = [npv(P, ks), npv(Q, kr), npv(P, kg), npv(Q, kg)];
  // The one rate turns the safe plan down and lets the risky one in.
  if (pOwn < 50000 || qOwn > -50000 || pGroup > -50000 || qGroup < 50000 || !clean(pOwn, -qOwn)) return null;
  const [known, other] = knowSafe ? [c.safe, c.risky] : [c.risky, c.safe];
  const [bKnown, bOther, wKnown] = knowSafe ? [bs, br, w] : [br, bs, tidy(1 - w)];
  const [kKnown, kOther] = knowSafe ? [ks, kr] : [kr, ks];
  const pcw = (x: number) => String(Math.round(100 * x));
  const rates = [...new Set([rf, ks, kg, rf + premium, kr])].sort((x, y) => x - y);
  const cost = tidy(pOwn - qOwn);
  return {
    prompt: {
      text: `${c.firm} has no debt. It runs two trades: ${c.safe} and ${c.risky}. The market gives its shares a beta of ${d2(bg)}. ${pcw(wKnown)}% of the value of the group lies in the ${known}. Listed firms that run only ${known}, also without debt, have an average beta of ${d2(bKnown)}. The risk-free rate is ${rf}% and the market premium is ${premium}%.\n\nTwo plans are before the board. They do not exclude each other, and money is there for both.\n- **Plan P** belongs to the ${c.safe}: ${c.p}. It costs ${inr(P.cost)} now and should bring ${inr(P.flow)} a year.\n- **Plan Q** belongs to the ${c.risky}: ${c.q}. It costs ${inr(Q.cost)} now and should bring ${inr(Q.flow)} a year.\nBoth run for ${n} years. Each has the usual risk of its trade.\n\nUntil now, the group has judged all plans at one rate, taken from its own beta.\n\n(a) Find the beta of the ${other}, and the rate for each trade.\n(b) Find the NPV of each plan at the rate of its own trade.\n(c) What does the one rate of the group say about the two plans? What would it cost the owners to follow it?\n(d) Advise the board on the two plans and on the rule.`,
      tables: [{ caption: `₹ 1 a year for ${n} years`, head: ['Rate a year', 'Annuity factor'], rows: rates.map((k) => [`${k}%`, d3(a(k))]) }],
    },
    conventions: ['The beta of the group is the average of the betas of its trades, weighted by value. The market premium is the market return less the risk-free rate.', 'Required return = risk-free rate + beta × market premium. Flows come at the end of each year.'],
    checkpoints: [
      percentCheck('other', `Rate for the ${other}`, kOther, `First the beta: take the part of the ${known} out of the beta of the group, and divide by the share that is left.`),
      percentCheck('known', `Rate for the ${known}`, kKnown, 'Use the beta of the listed firms of this trade.'),
      amount('p', 'Plan P: NPV at the rate of its trade', pOwn, 'Yearly flow × annuity factor − cost.'),
      amount('q', 'Plan Q: NPV at the rate of its trade (size, without a sign)', -qOwn, 'The same way, with the other rate. Then look at the sign.'),
      amount('cost', 'What the one rate would cost the owners in all', cost, 'Add the gain that is missed and the loss that is taken on.', (own) => (own.p ?? 0) + (own.q ?? 0)),
      amount('least', 'Plan Q: present value at the rate of its trade', tidy(qOwn + Q.cost), 'This is also the highest cost at which the plan would just be worth it.', (own) => Q.cost - (own.q ?? 0)),
    ],
    answer: [
      { text: `**(a) Beta and rates**\n${d2(bg)} = ${pcw(wKnown)}% × ${d2(bKnown)} + ${pcw(1 - wKnown)}% × beta of the ${other}.\nBeta of the ${other} = (${d2(bg)} − ${d3(wKnown * bKnown)}) ÷ ${d2(1 - wKnown)} = **${d2(bOther)}**.\nRate for the ${other}: ${rf}% + ${d2(bOther)} × ${premium}% = **${kOther}%**.\nRate for the ${known}: ${rf}% + ${d2(bKnown)} × ${premium}% = **${kKnown}%**.` },
      {
        text: '**(b) Each plan at the rate of its trade**',
        tables: [statement('NPV (₹)', [`Plan P at ${ks}%`, `Plan Q at ${kr}%`], [['Flow of a year', P.flow, Q.flow], ['Annuity factor', d3(a(ks)), d3(a(kr))], ['Present value', tidy(pOwn + P.cost), tidy(qOwn + Q.cost)], ['Less: Cost', P.cost, Q.cost], ['**NPV**', pOwn, qOwn]])],
      },
      {
        text: `**(c) The one rate of the group**\n${rf}% + ${d2(bg)} × ${premium}% = ${kg}%.`,
        tables: [statement(`NPV at ${kg}% (₹)`, ['Plan P', 'Plan Q'], [[`Flow × ${d3(a(kg))}`, tidy(pGroup + P.cost), tidy(qGroup + Q.cost)], ['Less: Cost', P.cost, Q.cost], ['**NPV**', pGroup, qGroup]])],
      },
      { text: `At ${kg}% the group would turn down Plan P and take Plan Q. Both answers are wrong. The owners would miss ${inr(pOwn)} and lose ${inr(-qOwn)}: **${inr(cost)}** in all.` },
      {
        text: `**(d) Advice**\n**Take Plan P and turn down Plan Q.** Plan P adds ${inr(pOwn)} at ${ks}%, a rate that fits its low risk. Plan Q would destroy ${inr(-qOwn)}. It would be worth taking only at a cost below ${inr(tidy(qOwn + Q.cost))}, or with higher flows.\n**Give up the one rate.** ${kg}% is an average of two trades and fits neither. If the rule stays, the group will pass over good plans in ${c.safe}, take poor ones in ${c.risky}, and become riskier year by year.\n**A limit:** the beta of the ${other} was worked out from two estimates and from shares of value. The board should compare it with listed firms of that trade, if there are any.`,
      },
    ],
    guide: [
      step(1, `Beta of the ${other}: ${d2(bOther)}`),
      step(1, `Rates of ${kKnown}% for the ${known} and ${kOther}% for the ${other}`),
      step(1, `Plan P at its own rate: NPV ${inr(pOwn)}`),
      step(1, `Plan Q at its own rate: minus ${inr(-qOwn)}`),
      step(1, `Both plans at ${kg}%, and both verdicts turned round`),
      step(0.5, `Cost of the old rule: ${inr(cost)}`),
      step(1, 'Take Plan P, turn down Plan Q, and use a rate for each trade'),
      step(0.5, 'A limit of the estimate, or what happens to the risk of the group over time'),
    ],
    watch: [
      'Weigh the betas with the shares of value. A plain average is right only at half and half.',
      'Beta multiplies the premium only, not the whole market return.',
      'Risk goes with the use of the money. That the same group pays for both plans does not matter.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const g = (re: RegExp) => grab(s, re);
  const [bg, share, bk, rf, m] = [g(/its shares a beta of (\d\.\d+)/), g(/(\d+)% of the value of the group/) / 100, g(/average beta of (\d\.\d+)/), g(/risk-free rate is (\d+)%/), g(/premium is (\d+)%/)];
  const other = Math.round(rf + otherBeta(bg, bk, share) * m);
  const known = Math.round(rf + bk * m);
  const f = Object.fromEntries((s.prompt.tables?.[0]?.rows ?? []).map((r) => [readNum(r[0] ?? ''), Number(r[1])]));
  const [pc = NaN, pf = NaN, qc = NaN, qf = NaN] = (t.match(/₹ [\d,]+\d/g) ?? []).map(readNum);
  const [low, high] = [Math.min(other, known), Math.max(other, known)];
  const [p, q] = [pf * (f[low] ?? NaN) - pc, qf * (f[high] ?? NaN) - qc];
  const one = f[Math.round(rf + bg * m)] ?? NaN;
  return p > 0 && q < 0 && pf * one < pc && qf * one > qc && agrees(s, { other, known, p: tidy(p), q: tidy(-q), cost: tidy(p - q), least: tidy(q + qc) });
}

export const groupUnit = unitsFor('V07')(2, 'One rate for two trades', 'Beta of a trade within a group, a rate for each plan, what one rate would cost, and advice', { build: patient(build, 6000), verify });
