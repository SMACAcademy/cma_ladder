/**
 * E08 numeric templates: AR and MR from revenue figures, the loss on earlier units, the output of
 * highest revenue, MR and elasticity through MR = AR × (e − 1) ÷ e, profit-maximising output, the
 * shut-down price and the better of two losses, equilibrium from a schedule and from straight lines,
 * surplus and shortage, and equilibrium after one or both curves shift. Every wrong option is the
 * exact result of a named slip. Each verify reads the printed figures and recomputes by another route
 * (revenue totals rather than the MR formula; profit by subtraction; substitution into both lines).
 */
import { toDecimals } from '@/engine/math/round';
import type { CommonError, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import {
  ELASTICITY,
  IGNORE_SIGN,
  LINEAR_MR,
  MR_RULE,
  MR_STEP,
  RUPEES,
  SIGNED_RUPEES,
  UNITS,
  answerText,
  count,
  err,
  figureMcq,
  firm,
  mcqMeta,
  near,
  numericMcq,
  readNumber,
  rowNumbers,
  rupeesIn,
  withRetries,
  type McqBody,
  type OptionFormat,
} from './E08.shared';

/** True when the answer option reads exactly as `format` shows `value`. */
const answerIs = (q: McqQuestion, format: OptionFormat, value: number) => Number.isFinite(value) && answerText(q) === format.text(value);

const dataRows = (q: McqQuestion, t = 0) => (q.prompt.tables?.[t]?.rows ?? []).map((_, i) => rowNumbers(q, i, t));

/** Amount in a table cell, with the ₹ in the column head. */
const cell = (n: number) => count(n);

// ---------------------------------------------------------------- c4: AR against MR

export const arVsMrTemplate: Template<McqQuestion> = {
  ...mcqMeta('ar-from-total-revenue', 'c4', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const q0 = rng.step(20, 80, 10);
    const q1 = q0 + 10;
    const p0 = rng.step(100, 400, 10);
    const p1 = p0 - rng.step(2, 6, 2);
    const tr0 = p0 * q0;
    const tr1 = p1 * q1;
    return numericMcq(rng, {
      prompt: rich(`${firm(rng)} earned total revenue of ${formatRupees(tr0)} on ${q0} units last month and ${formatRupees(tr1)} on ${q1} units this month. What is this month’s average revenue?`),
      conventions: ['Average revenue is total revenue ÷ units sold.'],
      hints: ['Use this month’s figures only.'],
      working: [{ title: 'Average revenue', text: `${formatRupees(tr1)} ÷ ${q1} = ${formatRupees(p1)}` }],
      explanation: 'Average revenue is the price per unit, found from the total revenue and units of the same period.',
      answer: p1,
      format: RUPEES,
      errors: [
        err((tr1 - tr0) / 10, 'Found marginal revenue instead.', 'The change in revenue ÷ the change in units is MR; AR is total revenue ÷ units.', true),
        err(p0, 'Used last month’s figures.', 'The question asks about this month.'),
        err(tr1 / q0, 'Divided this month’s revenue by last month’s units.', 'Revenue and units must belong to the same period.'),
        err(tr1 - tr0, 'Stopped at the change in revenue.', 'That is neither AR nor MR until it is divided by something.'),
      ],
    });
  }),
  verify(q) {
    const [, tr1] = rupeesIn(q.prompt.text);
    const units = [...q.prompt.text.matchAll(/(\d+) units/g)].map((m) => Number(m[1]));
    const q1 = units[1];
    return tr1 !== undefined && q1 !== undefined && answerIs(q, RUPEES, tr1 / q1);
  },
};

export const mrStepTemplate: Template<McqQuestion> = {
  ...mcqMeta('mr-from-total-revenue', 'c4', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const q0 = rng.step(20, 60, 10);
    const dq = rng.pick([1, 2, 5]);
    const q1 = q0 + dq;
    const p0 = rng.step(150, 500, 10);
    const p1 = p0 - rng.int(1, 2);
    const tr0 = p0 * q0;
    const tr1 = p1 * q1;
    const mr = (tr1 - tr0) / dq;
    if (mr <= 0) return null;
    return numericMcq(rng, {
      prompt: rich(`When sales rise from ${q0} to ${q1} units, the total revenue of ${firm(rng)} rises from ${formatRupees(tr0)} to ${formatRupees(tr1)}. What is the marginal revenue per unit over this range?`),
      conventions: [MR_STEP],
      hints: ['Divide the change in revenue by the change in units.'],
      working: [{ title: 'Marginal revenue', text: `(${formatRupees(tr1)} − ${formatRupees(tr0)}) ÷ (${q1} − ${q0}) = ${formatRupees(tr1 - tr0)} ÷ ${dq} = ${formatRupees(mr)}` }],
      explanation: 'Marginal revenue compares revenue before and after; it is below the new price, because the price cut hits every unit.',
      answer: mr,
      format: RUPEES,
      errors: [
        err(p1, 'Found the new average revenue.', 'Total revenue ÷ units is AR; MR is the change in revenue ÷ the change in units.', true),
        err(p0, 'Found the old average revenue.', 'MR is about the change, not the old price.'),
        err(tr1 - tr0, 'Did not divide by the change in units.', 'That is the change in revenue for all the extra units together.'),
        err((tr1 - tr0) / q1, 'Divided by total units.', 'Divide by the change in units, not the new total.'),
      ],
    });
  }),
  verify(q) {
    const [tr0, tr1] = rupeesIn(q.prompt.text);
    const m = /from (\d+) to (\d+) units/.exec(q.prompt.text);
    if (tr0 === undefined || tr1 === undefined || !m) return false;
    return answerIs(q, RUPEES, (tr1 - tr0) / (Number(m[2]) - Number(m[1])));
  },
};

const PRICE_HEAD = ['Units sold', 'Price per unit (₹)'];

export const mrScheduleTemplate: Template<McqQuestion> = {
  ...mcqMeta('mr-from-price-schedule', 'c4', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const prices = [rng.step(120, 300, 10)];
    for (let i = 1; i < 6; i++) prices.push((prices[i - 1] as number) - rng.step(2, 8, 2));
    const n = rng.int(3, 6);
    const p = prices[n - 1] as number;
    const before = prices[n - 2] as number;
    const trN = p * n;
    const trB = before * (n - 1);
    const mr = trN - trB;
    return numericMcq(rng, {
      prompt: rich(`${firm(rng)} can sell its product at these prices. What is the marginal revenue of unit ${n}?`, [table(PRICE_HEAD, prices.map((x, i) => [String(i + 1), cell(x)]))]),
      conventions: ['One price applies to all units sold.', MR_STEP],
      hints: [`Find total revenue at ${n} units and at ${n - 1} units.`],
      working: [
        { title: `Total revenue at ${n} units`, text: `${n} × ${formatRupees(p)} = ${formatRupees(trN)}` },
        { title: `Total revenue at ${n - 1} units`, text: `${n - 1} × ${formatRupees(before)} = ${formatRupees(trB)}` },
        { title: 'Marginal revenue', text: `${formatRupees(trN)} − ${formatRupees(trB)} = ${formatRupees(mr)}` },
      ],
      explanation: 'MR is the new total revenue less the old one; the price of the last unit alone overstates it because the earlier units also sell at the lower price.',
      answer: mr,
      format: RUPEES,
      errors: [
        err(p, 'Took the price of the unit as its MR.', 'With a falling price, every earlier unit also sells for less, so MR is below price.', true),
        err(before - p, 'Found the fall in price.', 'MR is the change in total revenue, not in price.'),
        err(trN, 'Stopped at total revenue.', 'Total revenue at that output is not the addition from the last unit.'),
        err(trB, 'Stopped at the earlier total revenue.', 'MR is the difference between the two totals.'),
        err(p - n * (before - p), 'Took the price cut off every unit, the new one too.', `The cut is lost only on the ${n - 1} units that could have sold at ${formatRupees(before)}; unit ${n} was never sold at the higher price.`),
      ],
    });
  }),
  verify(q) {
    const m = /of unit (\d+)\?/.exec(q.prompt.text);
    if (!m) return false;
    const n = Number(m[1]);
    const rows = dataRows(q);
    const tr = (u: number) => u * (rows[u - 1]?.[1] ?? NaN);
    return answerIs(q, RUPEES, tr(n) - tr(n - 1));
  },
};

export const trMaxTemplate: Template<McqQuestion> = {
  ...mcqMeta('highest-revenue-output', 'c4', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const mid = rng.pick([30, 40]);
    const b = rng.pick([1, 2, 5]);
    const a = 2 * b * mid;
    const outputs: number[] = [];
    for (let x = 10; x <= 2 * mid - 10; x += 10) outputs.push(x);
    const rows = outputs.map((x) => [count(x), cell(a - b * x)]);
    const last = outputs[outputs.length - 1] as number;
    return numericMcq(rng, {
      prompt: rich(`${firm(rng)} faces this demand schedule. At which of these sales levels is total revenue highest?`, [table(['Units sold', 'Price per unit (₹)'], rows)]),
      conventions: ['Only the sales levels in the table are possible.'],
      hints: ['Multiply each price by its units.'],
      working: outputs.map((x) => ({ title: `${x} units`, text: `${x} × ${formatRupees(a - b * x)} = ${formatRupees(x * (a - b * x))}` })),
      explanation: 'Total revenue rises while MR is positive and falls once MR turns negative, so it peaks where MR reaches zero.',
      answer: mid,
      format: UNITS,
      errors: [
        err(10, 'Chose the highest price.', 'A high price on few units gives a small total; revenue depends on price and units together.', true),
        err(last, 'Chose the largest sales.', 'Past the peak, the price cut costs more than the extra units bring in.'),
        err(mid + 10, 'Went one step past the peak.', 'One step past the peak, MR is negative, so revenue has already fallen.'),
        err(mid - 10, 'Stopped one step short of the peak.', 'Revenue is still rising here, because MR is positive.'),
      ],
    });
  }),
  verify(q) {
    const rows = dataRows(q);
    const best = rows.reduce((m, r) => (((r[0] ?? 0) * (r[1] ?? 0) > (m[0] ?? 0) * (m[1] ?? 0)) ? r : m), [0, 0]);
    return answerIs(q, UNITS, best[0] ?? NaN);
  },
};

export const lossOnEarlierTemplate: Template<McqQuestion> = {
  ...mcqMeta('loss-on-earlier-units', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const q = rng.int(20, 60);
    const p0 = rng.step(200, 900, 10);
    const cut = rng.int(1, 4);
    const p1 = p0 - cut;
    const loss = cut * q;
    const mr = p1 - loss;
    if (mr <= 0) return null;
    return numericMcq(rng, {
      prompt: rich(`${firm(rng)} sells ${q} units a day at ${formatRupees(p0)} each. To sell one more unit a day, it must cut the price of all units to ${formatRupees(p1)}. What is the marginal revenue of the extra unit?`),
      conventions: ['One price applies to all units sold.', 'Marginal revenue is the change in daily total revenue.'],
      hints: ['The extra unit brings in its price, but the earlier units each lose the cut.'],
      working: [
        { title: 'Gain on the extra unit', text: formatRupees(p1) },
        { title: 'Loss on earlier units', text: `${q} × ${formatRupees(cut)} = ${formatRupees(loss)}` },
        { title: 'Marginal revenue', text: `${formatRupees(p1)} − ${formatRupees(loss)} = ${formatRupees(mr)}` },
      ],
      explanation: 'MR is the new price less the loss on earlier units, so it is below price whenever price must fall to sell more.',
      answer: mr,
      format: RUPEES,
      errors: [
        err(p1, 'Took the new price as MR.', 'The earlier units also sell for less, and that loss must come off.', true),
        err(p1 + loss, 'Added the loss on earlier units.', 'The loss reduces revenue, so it is deducted.'),
        err(loss, 'Gave only the loss on earlier units.', 'MR is the gain on the extra unit less that loss.'),
        err(p0 - loss, 'Started from the old price.', 'The extra unit sells at the new price.'),
      ],
    });
  }),
  verify(q) {
    const [p0, p1] = rupeesIn(q.prompt.text);
    const m = /sells (\d+) units/.exec(q.prompt.text);
    if (p0 === undefined || p1 === undefined || !m) return false;
    const n = Number(m[1]);
    return answerIs(q, RUPEES, p1 * (n + 1) - p0 * n);
  },
};

// ---------------------------------------------------------------- c5: MR, AR and elasticity

export const mrFromElasticityTemplate: Template<McqQuestion> = {
  ...mcqMeta('mr-from-ar-elasticity', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const e = rng.pick([0.5, 0.75, 1.25, 1.5, 2, 2.5, 3, 4, 5]);
    const ar = rng.step(60, 900, 60);
    const mr = (ar * (e - 1)) / e;
    const errors: CommonError<number>[] =
      e > 1
        ? [
            err((ar * e) / (e - 1), 'Turned the fraction upside down.', 'The rule is AR × (e − 1) ÷ e, not AR × e ÷ (e − 1).', true),
            err(ar * (e - 1), 'Did not divide by e.', 'The rule divides by e as well.'),
            err(ar / e, 'Dropped the −1.', 'The top of the fraction is e − 1, not 1.'),
            err((ar * (e + 1)) / e, 'Used e + 1.', 'The top of the fraction is e − 1.'),
          ]
        : [
            err(-mr, 'Dropped the minus sign.', 'With e below 1, e − 1 is negative, so MR is negative.', true),
            err((ar * e) / (e - 1), 'Turned the fraction upside down.', 'The rule is AR × (e − 1) ÷ e, not AR × e ÷ (e − 1).'),
            err(ar * (e - 1), 'Did not divide by e.', 'The rule divides by e as well.'),
            err((ar * (e + 1)) / e, 'Used e + 1.', 'The top of the fraction is e − 1.'),
          ];
    return figureMcq(rng, {
      prompt: rich(`${firm(rng)} charges a price of ${formatRupees(ar)}, and the price elasticity of demand at this price is ${toDecimals(e, 2)}. What is its marginal revenue?`),
      conventions: [MR_RULE, IGNORE_SIGN],
      hints: ['Average revenue is the price.'],
      working: [{ title: 'Marginal revenue', text: `${formatRupees(ar)} × (${toDecimals(e, 2)} − 1) ÷ ${toDecimals(e, 2)} = ${SIGNED_RUPEES.text(mr)}` }],
      explanation: 'MR = AR × (e − 1) ÷ e links the three: MR is positive above unit elasticity and negative below it.',
      answer: mr,
      format: SIGNED_RUPEES,
      errors,
    });
  }),
  verify(q) {
    const [ar] = rupeesIn(q.prompt.text);
    const m = /at this price is (\d+\.\d+)/.exec(q.prompt.text);
    if (ar === undefined || !m) return false;
    const e = Number(m[1]);
    // AR − AR ÷ e, the same rule rearranged.
    return answerText(q) === SIGNED_RUPEES.text(ar - ar / e);
  },
};

export const elasticityFromRevenueTemplate: Template<McqQuestion> = {
  ...mcqMeta('elasticity-from-ar-mr', 'c5', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    // Two draws in three take e below 2, where dividing AR by MR overshoots the answer; above 2 every slip falls short.
    const e = rng.int(1, 3) <= 2 ? rng.pick([1.2, 1.25, 1.5]) : rng.pick([2, 2.5, 3, 4, 5]);
    const ar = rng.step(60, 900, 60);
    const mr = (ar * (e - 1)) / e;
    return numericMcq(rng, {
      prompt: rich(`At its present output, ${firm(rng)} has an average revenue of ${formatRupees(ar)} and a marginal revenue of ${formatRupees(mr)}. What is the price elasticity of demand at this point?`),
      conventions: [MR_RULE, IGNORE_SIGN],
      hints: ['Rearrange the rule to e = AR ÷ (AR − MR).'],
      working: [{ title: 'Elasticity', text: `${formatRupees(ar)} ÷ (${formatRupees(ar)} − ${formatRupees(mr)}) = ${ELASTICITY.text(e)}` }],
      explanation: 'Rearranging MR = AR × (e − 1) ÷ e gives e = AR ÷ (AR − MR).',
      answer: e,
      format: ELASTICITY,
      errors: [
        err(mr / (ar - mr), 'Put MR on top.', 'The top of the rearranged rule is AR, not MR.', true),
        err(ar / mr, 'Divided AR by MR.', 'The bottom of the rearranged rule is AR − MR.'),
        err((ar - mr) / ar, 'Turned the fraction upside down.', 'e = AR ÷ (AR − MR), not its reciprocal.'),
        err(ar / (ar + mr), 'Added MR at the bottom.', 'The bottom is AR − MR.'),
      ],
    });
  }),
  verify(q) {
    const [ar, mr] = rupeesIn(q.prompt.text);
    if (ar === undefined || mr === undefined) return false;
    const e = readNumber(answerText(q));
    // Put the answer back into the rule.
    return near((ar * (e - 1)) / e, mr);
  },
};

// ---------------------------------------------------------------- c6: profit and shutting down

export const profitTableTemplate: Template<McqQuestion> = {
  ...mcqMeta('profit-max-from-table', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const lots = [1, 2, 3, 4, 5, 6];
    const outputs = lots.map((n) => n * 10);
    const fall = rng.pick([2, 3, 4]);
    const start = rng.step(60, 100, 5);
    const tr = lots.map((n) => (start - fall * n) * n * 10);
    const fixed = rng.step(200, 600, 50);
    const step0 = rng.step(150, 300, 10);
    const rise = rng.step(40, 120, 10);
    const tc: number[] = [];
    let total = fixed;
    for (const n of lots) {
      total += step0 + rise * (n - 1);
      tc.push(total);
    }
    const profit = tr.map((r, i) => r - (tc[i] as number));
    const top = Math.max(...profit);
    if (profit.filter((p) => p === top).length !== 1 || top <= 0) return null;
    const best = outputs[profit.indexOf(top)] as number;
    const trTop = Math.max(...tr);
    if (tr.filter((p) => p === trTop).length !== 1) return null;
    const revOut = outputs[tr.indexOf(trTop)] as number;
    if (best === 60 || best === 10 || revOut === best) return null;
    const margins = lots.map((n, i) => (tr[i] as number) / (n * 10) - (tc[i] as number) / (n * 10));
    const topMargin = Math.max(...margins);
    const marginOut = outputs[margins.indexOf(topMargin)] as number;
    return numericMcq(rng, {
      prompt: rich(`${firm(rng)} can produce only in lots of 10 units. Which output maximises its profit?`, [table(['Output (units)', 'Total revenue (₹)', 'Total cost (₹)'], lots.map((_, i) => [count(outputs[i] as number), cell(tr[i] as number), cell(tc[i] as number)]))]),
      conventions: ['Output changes only in lots of 10 units, so compare the change in revenue and in cost lot by lot.'],
      hints: ['Keep adding a lot while it adds more to revenue than to cost.'],
      working: [
        { title: 'Profit at each output', text: outputs.map((x, i) => `${x}: ${SIGNED_RUPEES.text(profit[i] as number)}`).join('; ') },
        { title: 'Result', text: `Profit is highest at ${best} units: the last lot worth adding adds more to revenue than to cost, and the next adds more to cost than to revenue.` },
      ],
      explanation: 'A firm expands while MR exceeds MC and stops where one more lot would add more to cost than to revenue; that is the discrete form of MR = MC.',
      answer: best,
      format: UNITS,
      errors: [
        err(revOut, 'Maximised revenue instead of profit.', 'Highest revenue ignores cost; the last lots cost more than they bring in.', true),
        err(marginOut, 'Maximised profit per unit.', 'The firm wants the largest total profit, not the largest margin on each unit.'),
        err(60, 'Took the largest output.', 'Past the best point, extra lots add more to cost than to revenue.'),
        err(10, 'Took the smallest output.', 'Further lots still add to profit here.'),
      ],
    });
  }),
  verify(q) {
    const rows = dataRows(q);
    const best = rows.reduce((m, r) => (((r[1] ?? 0) - (r[2] ?? 0) > (m[1] ?? 0) - (m[2] ?? 0)) ? r : m), rows[0] ?? [0, 0, 0]);
    return answerIs(q, UNITS, best[0] ?? NaN);
  },
};

export const profitFunctionsTemplate: Template<McqQuestion> = {
  ...mcqMeta('profit-max-from-lines', 'c6', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    const out = rng.step(15, 60, 5);
    const b = rng.int(2, 5);
    const d = rng.int(2, 5);
    const c = rng.step(10, 80, 10);
    const a = c + (2 * b + d) * out;
    return numericMcq(rng, {
      prompt: rich(`A firm has average revenue AR = ${a} − ${b}Q and marginal cost MC = ${c} + ${d}Q, in rupees. What output maximises its profit?`),
      conventions: [LINEAR_MR],
      hints: ['Write MR from AR, then set MR = MC.'],
      working: [
        { title: 'Marginal revenue', text: `MR = ${a} − ${2 * b}Q` },
        { title: 'MR = MC', text: `${a} − ${2 * b}Q = ${c} + ${d}Q, so ${a - c} = ${2 * b + d}Q and Q = ${out}` },
      ],
      explanation: 'Profit is greatest where MR = MC. With a straight-line AR, MR falls twice as fast as AR.',
      answer: out,
      format: UNITS,
      errors: [
        err((a - c) / (b + d), 'Set AR = MC.', 'An extra unit adds MR to revenue, not AR, because price falls on all units.', true),
        err(a / (2 * b), 'Set MR = 0.', 'That output gives highest revenue, not highest profit.'),
        err((a - c) / (2 * b), 'Ignored the rise in MC.', 'MC rises with output, so the Q term in MC must be kept.'),
        err((a + c) / (2 * b + d), 'Added the constant in MC.', 'Moving it across the equals sign makes it a deduction.'),
        err((a - c) / (2 * b + 2 * d), 'Doubled the slope of MC as well.', 'Only AR is doubled to give MR; MC is already a marginal line.'),
      ],
    });
  }),
  verify(q) {
    const m = /AR = (\d+) − (\d+)Q and marginal cost MC = (\d+) \+ (\d+)Q/.exec(q.prompt.text);
    if (!m) return false;
    const [a, b, c, d] = m.slice(1).map(Number) as [number, number, number, number];
    const x = readNumber(answerText(q));
    // The answer balances MR and MC.
    return near(a - 2 * b * x, c + d * x);
  },
};

export const shutdownPriceTemplate: Template<McqQuestion> = {
  ...mcqMeta('shutdown-price-from-table', 'c6', 'complex', 3),
  generate: withRetries((rng): McqBody | null => {
    const outputs = [10, 20, 30, 40, 50];
    const low = rng.step(40, 150, 5);
    const bottom = rng.int(1, 3);
    const avc = outputs.map((_, i) => low + (i - bottom) * (i - bottom) * rng.pick([2, 3, 4]));
    const tvc = outputs.map((x, i) => x * (avc[i] as number));
    const fixed = 600 * rng.int(2, 6);
    const min = Math.min(...avc);
    if (avc.filter((v) => v === min).length !== 1) return null;
    const atc = outputs.map((x, i) => (avc[i] as number) + fixed / x);
    return numericMcq(rng, {
      prompt: rich(`A competitive firm has a total fixed cost of ${formatRupees(fixed)} and these variable costs. Below what market price should it stop producing in the short run?`, [table(['Output (units)', 'Total variable cost (₹)'], outputs.map((x, i) => [String(x), cell(tvc[i] as number)]))]),
      conventions: ['Only the outputs in the table are possible.'],
      hints: ['Divide each total variable cost by its output, and take the lowest.'],
      working: [
        { title: 'AVC at each output', text: outputs.map((x, i) => `${x}: ${formatRupees(avc[i] as number)}`).join('; ') },
        { title: 'Shut-down price', text: `The lowest AVC is ${formatRupees(min)}.` },
      ],
      explanation: 'The shut-down price is minimum AVC: below it, revenue does not even cover variable cost. Fixed cost is the same either way and plays no part.',
      answer: min,
      format: RUPEES,
      errors: [
        err(Math.min(...atc), 'Used minimum ATC.', 'Minimum ATC is the break-even price; a firm covering AVC still does better by producing.', true),
        err(fixed / 50, 'Used fixed cost per unit at the largest output.', 'Fixed cost has no part in the shut-down decision.'),
        err(avc[4] as number, 'Used AVC at the largest output.', 'The test is the lowest AVC, wherever it falls.'),
        err(avc[0] as number, 'Used AVC at the smallest output.', 'The test is the lowest AVC, wherever it falls.'),
        err(min + fixed / 50, 'Added fixed cost per unit at the largest output.', 'Fixed cost has no part in the shut-down decision.'),
      ],
    });
  }),
  verify(q) {
    const avc = dataRows(q).map((r) => (r[1] ?? NaN) / (r[0] ?? NaN));
    return answerIs(q, RUPEES, Math.min(...avc));
  },
};

export const shutdownLossTemplate: Template<McqQuestion> = {
  ...mcqMeta('better-of-two-losses', 'c6', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    const q = rng.step(100, 500, 50);
    const avc = rng.step(60, 200, 5);
    const fixed = rng.step(20000, 60000, 2000);
    const stop = rng.bool();
    const gap = rng.step(5, 30, 5);
    const p = stop ? avc - gap : avc + gap;
    const contribution = (p - avc) * q;
    const lossIfProducing = fixed - contribution;
    if (lossIfProducing <= 0) return null;
    const best = Math.min(lossIfProducing, fixed);
    return numericMcq(rng, {
      prompt: rich(`If it produces, a competitive firm’s best output is ${count(q)} units, at which its average variable cost is ${formatRupees(avc)}. Its total fixed cost is ${formatRupees(fixed)} and the market price is ${formatRupees(p)}. The firm picks the better of producing and shutting down. What is its loss?`),
      conventions: ['A firm that shuts down still bears its fixed cost and has no variable cost or revenue.'],
      hints: ['Work out the loss each way, and take the smaller.'],
      working: [
        { title: 'If it produces', text: `Revenue ${formatRupees(p * q)} − variable cost ${formatRupees(avc * q)} − fixed cost ${formatRupees(fixed)} gives a loss of ${formatRupees(lossIfProducing)}.` },
        { title: 'If it shuts down', text: `The loss is the fixed cost, ${formatRupees(fixed)}.` },
        { title: 'Better choice', text: `${stop ? 'Shut down' : 'Keep producing'}: the loss is ${formatRupees(best)}.` },
      ],
      explanation: stop ? 'Price is below AVC, so producing adds to the loss; shutting down limits the loss to fixed cost.' : 'Price is above AVC, so producing pays part of fixed cost and the loss is less than fixed cost.',
      answer: best,
      format: RUPEES,
      errors: stop
        ? [
            err(lossIfProducing, 'Kept producing.', 'Price is below AVC, so each unit adds to the loss.', true),
            err(fixed + avc * q, 'Counted variable cost as well as fixed cost after shutting down.', 'A firm that shuts down has no variable cost.'),
            err(gap * q, 'Counted only the shortfall on variable cost.', 'Fixed cost must still be paid.'),
            err(fixed - gap * q, 'Deducted the shortfall from fixed cost.', 'A shortfall on variable cost adds to the loss if the firm produces, and is avoided if it stops.'),
          ]
        : [
            err(fixed, 'Shut down although price covers AVC.', 'Price above AVC pays part of fixed cost, so producing gives a smaller loss.', true),
            err(fixed + contribution, 'Added the amount left over after variable cost to fixed cost.', 'The amount left over after variable cost reduces the loss.'),
            err(contribution, 'Gave the amount left over after variable cost.', 'That is what is available towards fixed cost, not the loss.'),
            err(avc * q, 'Gave total variable cost.', 'The loss compares total cost with revenue.'),
          ],
    });
  }),
  verify(q) {
    const [avc, fixed, p] = rupeesIn(q.prompt.text);
    const m = /best output is ([\d,]+) units/.exec(q.prompt.text);
    if (avc === undefined || fixed === undefined || p === undefined || !m) return false;
    const units = Number((m[1] ?? '').replace(/,/g, ''));
    const profitIfProducing = p * units - avc * units - fixed;
    return answerIs(q, RUPEES, Math.min(-profitIfProducing, fixed));
  },
};
