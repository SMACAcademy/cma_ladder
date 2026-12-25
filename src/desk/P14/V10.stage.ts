/** V10.d3: a first stage that loses money and a second stage valued by the Black-Scholes formula, at two volatilities. */
import type { Rng } from '@/generators/rng';
import { areaBelow, distances } from '@/engine/investment/realOptions';
import { roundTo } from '@/engine/math/round';
import { pickPlant } from '@/generators/V/V10.shared';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, cellNumber, dec, grab, money, near, patient, plain } from './V10.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const area = (z: number) => roundTo(areaBelow(z), 4);
interface Terms { worth: number; price: number; years: number; ratePct: number }
/** d1 and d2 to two decimals, from the printed logarithm; null where rounding is on the edge or differs from the exact way. */
function cut(t: Terms, vol: number): { d1: number; d2: number; top: number } | null {
  const v = vol / 100;
  const ln = roundTo(Math.log(t.worth / t.price), 4);
  const root = Math.sqrt(t.years);
  const top = ln + (t.ratePct / 100 + (v * v) / 2) * t.years;
  const raw = top / (v * root);
  const d1 = roundTo(raw, 2);
  const exact = distances({ ...t, volatilityPct: vol }).d1;
  if (roundTo(exact, 2) !== d1 || Math.abs(Math.abs(raw * 100 - Math.floor(raw * 100)) - 0.5) < 0.08) return null;
  return { d1, d2: roundTo(d1 - v * root, 2), top: roundTo(top, 4) };
}

function build(rng: Rng): DeskSheet | null {
  const s = pickPlant(rng);
  const t: Terms = { worth: rng.step(50, 160, 5) * LAKH, price: rng.step(60, 190, 5) * LAKH, years: rng.pick([1, 4]), ratePct: rng.pick([5, 6, 8, 10]) };
  const [vol, low] = [rng.pick([40, 45, 50, 60]), rng.pick([20, 25, 30])];
  const [a, b] = [cut(t, vol), cut(t, low)];
  if (a === null || b === null || t.worth >= t.price || t.worth < 0.6 * t.price) return null;
  const factor = roundTo(Math.exp((-t.ratePct / 100) * t.years), 4);
  const due = near(t.price * factor);
  const value = (z: { d1: number; d2: number }) => near(t.worth * area(z.d1)) - near(due * area(z.d2));
  const [right, weak] = [value(a), value(b)];
  const pv = rng.step(60, 180, 2) * LAKH;
  const lossNow = rng.int(3, 40) * LAKH;
  const plan = right - lossNow;
  const holds = weak > lossNow;
  if (holds !== rng.pick([true, false]) || plan < LAKH || Math.abs(weak - lossNow) < LAKH || weak < LAKH || !clean(right, weak, plan)) return null;
  const zs = [...new Set([a.d1, a.d2, b.d1, b.d2, roundTo(-a.d1, 2), roundTo(-b.d2, 2), roundTo(a.d1 + 0.1, 2)])].sort((x, y) => x - y);
  const ln = roundTo(Math.log(t.worth / t.price), 4);
  const root = Math.sqrt(t.years);
  const line = (z: { d1: number; d2: number; top: number }, v: number) => `d1 = [${dec(ln, 4)} + (${plain(t.ratePct / 100)} + ${plain((v * v) / 20000)}) × ${t.years}] ÷ (${plain(v / 100)} × ${root}) = ${dec(z.top, 4)} ÷ ${plain((v / 100) * root)} = ${dec(z.d1, 2)}. d2 = ${dec(z.d1, 2)} − ${plain((v / 100) * root)} = ${dec(z.d2, 2)}`;
  const parts = (z: { d1: number; d2: number }) => `${inr(t.worth)} × ${dec(area(z.d1), 4)} − ${inr(due)} × ${dec(area(z.d2), 4)} = ${inr(near(t.worth * area(z.d1)))} − ${inr(near(due * area(z.d2)))}`;
  return {
    prompt: {
      text: `${s.firm} can build ${s.plan} now for ${inr(pv + lossNow)}. The cash flows of this first stage are worth ${inr(pv)}. If it is built, the firm gets the right to ${s.grow} at the end of year ${t.years}, as a second stage, for ${inr(t.price)}. The cash flows of the second stage are worth ${inr(t.worth)} today. Without the first stage there is no second one.\n\nFrom similar plants, an analyst puts the standard deviation of the yearly return on the second stage at ${vol}%. A colleague thinks that ${low}% is nearer to the truth. The risk-free rate is ${t.ratePct}% a year, compounded continuously.\n\n(a) What is the first stage worth by itself? And what would the second stage be worth if the firm had to decide on it today?\n(b) Value the right to the second stage by the Black-Scholes formula with ${vol}%.\n(c) What is the whole plan worth?\n(d) Repeat (b) with ${low}%. Does the decision change?\n(e) Advise the firm.`,
      tables: [{ caption: 'Area under the normal curve to the left of z', head: ['z', 'Area'], rows: zs.map((z) => [dec(z, 2), dec(area(z), 4)]) }],
    },
    conventions: [`ln(${plain(t.worth / LAKH)} ÷ ${plain(t.price / LAKH)}) = ${dec(ln, 4)}. ₹ 1 due at the end of year ${t.years} is worth ₹ ${dec(factor, 4)} today.`, 'Round d1 and d2 to two decimals and amounts to whole rupees. The right can be used only at that date, and no cash flow is lost before then.'],
    checkpoints: [
      amount('loss', 'Loss of the first stage by itself', lossNow, 'Outlay less the worth of its cash flows.'),
      amount('due', 'Outlay of the second stage in money of today', due, 'Multiply with the factor that is given.'),
      amount('right', `Worth of the right with ${vol}%`, right, 'Cash flows × N(d1) less the discounted outlay × N(d2).', (own) => near(t.worth * area(a.d1)) - near((own.due ?? 0) * area(a.d2)), 0.0005),
      amount('plan', 'Worth of the whole plan', plan, 'The right less the loss of the first stage.', (own) => (own.right ?? 0) - (own.loss ?? 0), 0.0005),
      amount('weak', `Worth of the right with ${low}%`, weak, 'Work out d1 and d2 again. Both change.', (own) => near(t.worth * area(b.d1)) - near((own.due ?? 0) * area(b.d2)), 0.0005),
    ],
    answer: [
      { text: `**(a) Each stage as a fixed plan**\nFirst stage: ${inr(pv)} − ${inr(pv + lossNow)} = **${money(-lossNow)}**.\nSecond stage, decided today: ${inr(t.worth)} − ${inr(t.price)} × ${dec(factor, 4)} = ${inr(t.worth)} − ${inr(due)} = ${money(t.worth - due)}.\n${t.worth < due ? 'Taken as fixed plans, both lose money.' : 'As fixed plans, the two together are worth ' + money(t.worth - due - lossNow) + '.'}` },
      { text: `**(b) Right to the second stage with ${vol}%**\nS = ${inr(t.worth)}, X = ${inr(t.price)}, t = ${t.years}, r = ${plain(t.ratePct / 100)}, σ = ${plain(vol / 100)}.\n${line(a, vol)}.\nN(d1) = ${dec(area(a.d1), 4)}, N(d2) = ${dec(area(a.d2), 4)}.\nC = ${parts(a)} = **${inr(right)}**.` },
      { text: `**(c) Whole plan**\n${money(-lossNow)} + ${inr(right)} = **${inr(plan)}**.` },
      { text: `**(d) With ${low}%**\n${line(b, low)}.\nN(d1) = ${dec(area(b.d1), 4)}, N(d2) = ${dec(area(b.d2), 4)}.\nC = ${parts(b)} = **${inr(weak)}**.\nWhole plan: ${money(weak - lossNow)}. ${holds ? 'It is smaller, but still above nil. The decision stays the same.' : 'It is below nil. The decision changes.'}` },
      { text: `**(e) Advice**\n${holds ? `**Build the first stage.** It loses ${inr(lossNow)} but buys a right worth at least ${inr(weak)}, even at the lower estimate.` : `**The advice hangs on the volatility.** With ${vol}% the plan gains ${inr(plan)}, with ${low}% it loses ${inr(lossNow - weak)}. Before the money is spent, the firm should check the estimate: which plants were compared, and over which years?`}\nThe plan pays as long as the right is worth more than ${inr(lossNow)}. The firm will look again at the end of year ${t.years}. It will then pay ${inr(t.price)} only if the cash flows are worth more than that.\nA higher volatility raises the worth of the right, since good cases bring more and bad ones cost nothing further. This also makes it easy to dress up a weak plan, so the source of the figure must be shown.` },
    ],
    guide: [
      step(0.5, `First stage worth ${money(-lossNow)}`),
      step(0.5, 'Second stage as a fixed plan, with the outlay discounted'),
      step(1, `d1 = ${dec(a.d1, 2)} and d2 = ${dec(a.d2, 2)} with the working`),
      step(1, `Right worth ${inr(right)}`),
      step(1, `Whole plan worth ${inr(plan)}`),
      step(1, `With ${low}%: d1 = ${dec(b.d1, 2)}, d2 = ${dec(b.d2, 2)}, right worth ${inr(weak)}`),
      step(1, holds ? 'Decision stays the same at the lower estimate' : 'Decision changes at the lower estimate'),
      step(1, 'Advice that weighs the doubt about the volatility'),
    ],
    watch: [
      'S is the worth of the second stage’s cash flows, without its outlay. The outlay is X.',
      'The area for a negative z is below 0.5. Look at the sign before you read the table.',
      `${t.years === 1 ? 'Write the volatility as a decimal: 0.40 and not 40.' : 'The root of 4 years is 2. The volatility for the whole time is 2 × σ, not 4 × σ.'}`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const [outlay, pv, price, worth] = [g(/now for ₹ ([\d,]+)\./), g(/first stage are worth ₹ ([\d,]+)/), g(/second stage, for ₹ ([\d,]+)/), g(/second stage are worth ₹ ([\d,]+)/)];
  const [years, rate, vol, low] = [g(/end of year (\d)/), g(/rate is (\d+)%/), g(/second stage at (\d+)%/), g(/thinks that (\d+)%/)];
  const factor = Number(/is worth ₹ (0\.\d+) today/.exec(s.conventions[0] ?? '')?.[1]);
  const look = (z: number) => Number(at(s.prompt.tables?.[0]?.rows.find((r) => Math.abs(cellNumber(r[0]) - z) < 1e-9) ?? ['', 'NaN'], 1));
  const right = (v: number) => {
    const d1 = roundTo(distances({ worth, price, years, ratePct: rate, volatilityPct: v }).d1, 2);
    return near(worth * look(d1)) - near(near(price * factor) * look(roundTo(d1 - (v / 100) * Math.sqrt(years), 2)));
  };
  const loss = outlay - pv;
  return (s.answer[4]?.text ?? '').includes(right(low) > loss ? '**Build the first stage.**' : '**The advice hangs on the volatility.**') && agrees(s, { loss, due: near(price * factor), right: right(vol), plan: right(vol) - loss, weak: right(low) });
}

export const stageUnit = unitsFor('V10')(3, 'A pilot that opens a second stage', 'A fixed plan against a right, the Black-Scholes value at two volatilities, and whether the decision holds', { build: patient(build, 1500), verify });
