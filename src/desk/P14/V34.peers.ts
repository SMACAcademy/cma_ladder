/** V34.d1: a project in a new trade. Two peers cleared of debt, the beta and the average rate of the project, NPV at two rates, and advice. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { annuityFactor } from '@/engine/finance/investment';
import { assetBeta, equityBeta } from '@/engine/investment/gearedBeta';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, bare, cells, dec, get, near, patient, rate, tidy } from './V34.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const TAX = 25;
const K = 0.75;
/** Risk-free rate, premium, debt share, rate for debt, asset beta and average rate, chosen so that the average rate is whole. */
const CASES = [
  { f: 5, p: 6, w: 25, kd: 7, u: 0.7, r: 9 },
  { f: 5, p: 6, w: 25, kd: 8, u: 1.2, r: 12 },
  { f: 5, p: 8, w: 25, kd: 8, u: 0.9, r: 12 },
  { f: 5, p: 8, w: 25, kd: 8, u: 1.3, r: 15 },
  { f: 6, p: 8, w: 25, kd: 8, u: 0.8, r: 12 },
  { f: 6, p: 8, w: 25, kd: 8, u: 1.2, r: 15 },
  { f: 6, p: 8, w: 50, kd: 8, u: 1, r: 13 },
  { f: 7, p: 6, w: 25, kd: 9, u: 0.9, r: 12 },
  { f: 7, p: 7, w: 25, kd: 10, u: 1.2, r: 15 },
  { f: 7, p: 7, w: 50, kd: 9, u: 1, r: 13 },
] as const;
const PLANS = [
  { firm: 'Tapti Tiles', plan: 'a chain of eye clinics', peers: ['Drishti Clinics', 'Nayan Eyecare'] },
  { firm: 'Koyna Yarns', plan: 'a network of cold stores', peers: ['Himani Stores', 'Sheetal Depots'] },
  { firm: 'Betwa Biscuits', plan: 'a set of driving schools', peers: ['Sarthi Schools', 'Pahiya Training'] },
  { firm: 'Sharada Pipes', plan: 'a chain of play centres for children', peers: ['Khilona Parks', 'Bachpan Centres'] },
  { firm: 'Gomti Leather', plan: 'a line of river ferries', peers: ['Naav Ferries', 'Kinara Boats'] },
] as const;
const MIXES = [[20, 100], [40, 100], [60, 100], [80, 100], [60, 60], [60, 50], [40, 50], [90, 150]] as const;
const factor = (r: number, n: number) => annuityFactor(r, n, 3);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const x = rng.pick(PLANS);
  const n = rng.pick([6, 7, 8, 10]);
  const own = c.r + rng.pick([-3, -2, 2, 3]);
  const gap = rng.pick([-0.1, 0.1]);
  const mixes = rng.shuffle(MIXES).slice(0, 2);
  const peers = [c.u - gap, c.u + gap].map((u, i) => {
    const [debt, equity] = get(mixes, i);
    return { name: x.peers[i as 0], u: tidy(u), debt, equity, beta: equityBeta(tidy(u), { debt, equity, tax: 0.25 }) };
  });
  const be = equityBeta(c.u, { debt: c.w, equity: 100 - c.w, tax: 0.25 });
  const ke = tidy(c.f + be * c.p);
  const outlay = rng.step(300, 900, 50) * LAKH;
  const [af, afOwn] = [factor(c.r, n), factor(own, n)];
  const flow = Math.round((outlay / ((af + afOwn) / 2) + rng.pick([-3, -1, 0, 1, 3]) * LAKH) / LAKH) * LAKH;
  const [npv, wrong] = [near(flow * af - outlay), near(flow * afOwn - outlay)];
  const least = near(outlay / af);
  if (peers.some((p) => !clean(p.beta * 100)) || Math.min(Math.abs(npv), Math.abs(wrong)) < 2 * LAKH || npv > 0 === wrong > 0 || !clean(ke * 1000)) return null;
  // Lenders ask more than the risk-free rate. If all of it were pay for market risk, the decision must still be the same.
  const debtBeta = (c.kd - c.f) / c.p;
  const cleared = peers.reduce((s, p) => s + assetBeta(p.beta, { debt: p.debt, equity: p.equity, tax: 0.25, debtBeta }) / peers.length, 0);
  const strict = ((100 - c.w) * (c.f + equityBeta(cleared, { debt: c.w, equity: 100 - c.w, tax: 0.25, debtBeta }) * c.p) + c.w * c.kd * K) / 100;
  const good = npv > 0;
  if (flow * annuityFactor(strict, n) > outlay !== good) return null;
  const kdNet = c.kd * K;
  const rates = [...new Set([c.r - 1, c.r, c.r + 1, own])].sort((a, b) => a - b);
  const side = (v: number) => (v > 0 ? '' : '−');
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan}, a trade that is new to it. The outlay of ${inr(outlay)} is due now. The plan brings ${inr(flow)} a year after tax, at the end of each of ${n} years, with nothing left afterwards. It will be paid for with ${c.w}% debt and ${100 - c.w}% equity, and this mix fits what the plan can carry. The debt costs ${c.kd}% a year before tax.\n\nTwo listed firms work in this trade alone. The tax rate is ${TAX}% for all, the risk-free rate ${c.f}%, and the market premium ${c.p} points. ${x.firm} has always used its own average rate of ${own}%.\n\n(a) Find the asset beta of each listed firm, and their plain average.\n(b) Find the equity beta of the plan and the return that shareholders should require.\n(c) Find the average rate after tax for the plan.\n(d) Find the net present value at this rate and at the old rate of the firm.\n(e) Which yearly sum would the plan need at least? Explain to the board which rate counts, and advise.`,
      tables: [
        { caption: 'Listed firms', head: ['Firm', 'Equity beta', 'Debt (₹ crore)', 'Equity (₹ crore)'], rows: peers.map((p) => [p.name, String(p.beta), String(p.debt), String(p.equity)]) },
        { caption: `Value today of ₹ 1 a year for ${n} years`, head: ['Rate', ...rates.map((r) => `${r}%`)], rows: [['Factor', ...rates.map((r) => toDecimals(factor(r, n), 3))]] },
      ],
    },
    conventions: ['Debt is a lasting sum. Take its beta as 0, although lenders ask a little more than the risk-free rate. Put debt × (1 − tax rate) into the formula.', 'Values of debt and equity are market values.', 'Round the least yearly sum to the nearest rupee.'],
    checkpoints: [
      amount('equity', `Return a year that shareholders should require on ${inr(LAKH)} in this plan`, near(ke * 1000), 'Asset betas first, then their average, then the debt of the plan.', undefined, 0.001),
      amount('average', `Average cost a year of ${inr(LAKH)} for the plan, after tax`, c.r * 1000, 'Weigh the two rates with the mix of the plan. Interest counts after tax.', (o) => near(((o.equity ?? 0) * (100 - c.w)) / 100 + kdNet * c.w * 10), 0.001),
      amount('npv', 'Net present value at the rate of the plan, without its sign', Math.abs(npv), 'Yearly sum × factor − outlay.', (o) => Math.abs(near(flow * factor(near((o.average ?? 0) / 10) / 100, n) - outlay)), 0.001),
      amount('wrong', 'Net present value at the old rate of the firm, without its sign', Math.abs(wrong), 'The same step with the factor for the old rate.', undefined, 0.001),
      amount('least', 'Least yearly sum at which the plan is worth while', least, 'Outlay ÷ factor of the right rate.', (o) => near(outlay / factor(near((o.average ?? 0) / 10) / 100, n)), 0.001),
    ],
    answer: [
      {
        text: '**(a) Asset betas**\nAsset beta = equity beta ÷ (1 + 0.75 × debt ÷ equity).',
        tables: [{ caption: 'Debt taken out', head: ['Firm', 'Working', 'Asset beta'], rows: [...peers.map((p) => [p.name, `${p.beta} ÷ (1 + 0.75 × ${p.debt} ÷ ${p.equity})`, `**${bare(p.u)}**`]), ['**Average**', '', `**${c.u}**`]] }],
      },
      { text: `**(b) The debt of the plan put in**\nEquity beta: ${c.u} × (1 + 0.75 × ${c.w} ÷ ${100 - c.w}) = **${bare(be)}**.\nRequired by shareholders: ${c.f}% + ${bare(be)} × ${c.p}% = **${rate(ke)}**, that is **${inr(ke * 1000)}** a year on ${inr(LAKH)}.` },
      { text: `**(c) Average rate**\n${(100 - c.w) / 100} × ${rate(ke)} + ${c.w / 100} × ${c.kd}% × 0.75 = **${c.r}%**, that is **${inr(c.r * 1000)}** a year on ${inr(LAKH)}.` },
      { text: `**(d) Net present value**\nAt ${c.r}%: ${inr(flow)} × ${toDecimals(af, 3)} − ${inr(outlay)} = **${side(npv)}${inr(Math.abs(npv))}**.\nAt ${own}%: ${inr(flow)} × ${toDecimals(afOwn, 3)} − ${inr(outlay)} = **${side(wrong)}${inr(Math.abs(wrong))}**.` },
      { text: `**(e) Which rate counts, and advice**\nLeast yearly sum: ${inr(outlay)} ÷ ${toDecimals(af, 3)} = **${inr(least)}**. The plan brings ${inr(Math.abs(flow - least))} ${good ? 'more' : 'less'}.\nThe rate of ${own}% is the pay for the risk and the debt of ${x.firm} as it is. The plan works in another trade. Its risk is that of ${x.peers[0]} and ${x.peers[1]}, so ${c.r}% counts.\n**${good ? 'Accept the plan.' : 'Refuse the plan.'}** ${good ? `At the old rate, the firm would have turned down a plan that adds ${inr(npv)}.` : `At the old rate, the firm would have taken a plan that destroys ${inr(-npv)}. It should think again if the yearly sum can be raised to ${inr(least)}.`}\nTwo firms are a thin base for a beta. The board should look for more peers and test the yearly sum before it decides for good.` },
    ],
    guide: [
      step(1, `Asset betas of ${bare(at(peers.map((p) => p.u), 0))} and ${bare(at(peers.map((p) => p.u), 1))}, each with the debt of its own firm`),
      step(0.5, `Average asset beta of ${c.u}`),
      step(1, `Equity beta of ${bare(be)} with the debt of the plan`),
      step(0.5, `Required return of ${rate(ke)} for equity`),
      step(1, `Average rate of ${c.r}% with interest after tax`),
      step(1, `Net present value of ${side(npv)}${inr(Math.abs(npv))} at the right rate`),
      step(0.5, `Net present value of ${side(wrong)}${inr(Math.abs(wrong))} at the old rate`),
      step(0.5, `Least yearly sum of ${inr(least)}`),
      step(1, 'Reason for the rate of the trade, and a clear decision with its limits'),
    ],
    watch: [
      'Clear each firm with its own debt before you take the average.',
      `A debt share of ${c.w}% means debt ÷ equity of ${c.w} ÷ ${100 - c.w}.`,
      'Do not change the rate to suit the firm that invests. The risk lies in the plan.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [b, d, e] = [cells(s, 1), cells(s, 2), cells(s, 3)];
  const u = (assetBeta(at(b, 0), { debt: at(d, 0), equity: at(e, 0), tax: 0.25 }) + assetBeta(at(b, 1), { debt: at(d, 1), equity: at(e, 1), tax: 0.25 })) / 2;
  const [w, kd, f, p, own] = [dec(s, /with (\d+)% debt/) / 100, dec(s, /debt costs (\d+)%/), dec(s, /risk-free rate (\d+)%/), dec(s, /premium (\d+) points/), dec(s, /rate of (\d+)%\./)];
  const [outlay, flow, n] = [dec(s, /outlay of ₹ ([\d,]+)/), dec(s, /brings ₹ ([\d,]+) a year/), dec(s, /each of (\d+) years/)];
  // Equity × its beta = asset beta × (equity + debt after tax), per rupee of capital.
  const pay = u * (1 - w + 0.75 * w) * p;
  const r = (1 - w) * f + pay + w * kd * 0.75;
  const value = (x: number) => { let v = 0; for (let i = 1; i <= n; i += 1) v += (1 + x / 100) ** -i; return Math.round(v * 1000) / 1000; };
  const npv = flow * value(near(r)) - outlay;
  return Math.abs(r - near(r)) < 1e-6 && (s.answer[4]?.text ?? '').includes('**Accept the plan.**') === npv > 0 && agrees(s, {
    equity: near((f + pay / (1 - w)) * 1000), average: near(r * 1000), npv: near(Math.abs(npv)), wrong: near(Math.abs(flow * value(own) - outlay)), least: near(outlay / value(near(r))),
  });
}

export const peersUnit = wholeQuestion(unitsFor('V34')(1, 'A new trade and two listed peers', 'Betas cleared of debt, the average rate of a plan, its net present value at two rates, and advice', { build: patient(build, 1500), verify }));
