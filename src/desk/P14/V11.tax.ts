/** V11.d2: margins after tax. How far sales may fall and the outlay may rise, and whether the plan survives a higher tax rate. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import { marginOf, planNpv, type Plan } from '@/engine/investment/sensitivity';
import type { DeskSheet } from '../types';
import { FACTOR, amount, dec, factorLine, grab, money, near, p2, patient, pickWare, plain } from './V11.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

/** What each open point asks the firm to do. A law matters only if it can turn the decision. */
const FACTS = [
  { fact: 'The sales head has signed orders for the first year only.', say: 'Orders cover one year only, so the margin of sales matters most. More orders should be won before the money is spent.' },
  { fact: 'The builder’s price is a rough guess.', say: 'The outlay is a rough guess, so a firm offer should be had first and set beside the highest outlay found above.' },
  { fact: 'A law on the new tax rate is expected within weeks.', say: 'The law is only weeks away, and it can turn the decision. If the plan can wait that long at no cost, the board should wait for it.', safe: 'The board need not wait for the law, since the plan pays at either rate. It should use the time to make the sales figures firmer.' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const w = pickWare(rng);
  const extra = rng.pick(FACTS);
  const [years, ratePct] = [rng.int(4, 8), rng.pick([10, 12, 14, 15])];
  const [tax, rise] = [rng.pick([20, 25, 30]), rng.pick([5, 8, 10, 12, 15])];
  const A = annuityFactor(ratePct, years, 3);
  const dep = rng.step(6, 80, 1) * 1_00_000;
  const outlay = dep * years;
  const sales = rng.step(60, 900, 10) * 1_00_000;
  const costs = near((sales * rng.step(55, 82, 1)) / 1_00_00_000) * 1_00_000;
  const profit = sales - costs - dep;
  if (profit < 2_00_000) return null;
  const taxed = near((profit * tax) / 100);
  const flow = sales - costs - taxed;
  const pv = near(flow * A);
  const npv = pv - outlay;
  const fall = near(npv / ((1 - tax / 100) * A));
  const shield = (tax / 100) * (A / years);
  const up = near(npv / (1 - shield));
  const more = near((profit * rise * A) / 100);
  const lives = npv > more;
  if (npv < 0.03 * outlay || npv > 0.4 * outlay || lives !== rng.pick([true, false]) || Math.abs(npv - more) < 1_00_000 || !clean(npv, fall, up, more)) return null;
  return {
    prompt: {
      text: `${w.firm} plans a line for ${w.many} with an outlay of ${inr(outlay)} and a life of ${years} years. Yearly sales are planned at ${inr(sales)}, all for cash, and yearly cash costs at ${inr(costs)}. Tax is ${tax}%. ${extra.fact}\n\n(a) Work out the yearly cash flow after tax and the NPV.\n(b) By how much may **yearly sales** fall, in rupees before tax, before the NPV is nil? The costs stay as planned.\n(c) By how much may the **outlay** rise before the NPV is nil?\n(d) The state may raise the tax rate to ${tax + rise}% for all years. What does the extra tax cost in money of today? Does the plan still pay?\n(e) What do these results tell the board?`,
    },
    conventions: [factorLine(years, ratePct, A), 'For tax, the outlay is written off in equal parts over the life, down to nil; a higher outlay in the same way. Tax is paid in the year of the profit, and the firm has other profits against which it can set a loss.', 'Round to whole rupees. The cost of capital does not change with the tax rate.'],
    checkpoints: [
      amount('flow', 'Yearly cash flow after tax', flow, 'Tax falls on the profit after depreciation. Depreciation itself is no cash.'),
      amount('npv', 'NPV of the plan', npv, 'Cash flow after tax × factor, less the outlay.', (own) => near((own.flow ?? 0) * A) - outlay, 0.0002),
      amount('fall', 'Fall in yearly sales that can be borne', fall, 'One rupee of sales less costs the firm only the part that is left after tax, in each year.', (own) => near((own.npv ?? 0) / ((1 - tax / 100) * A)), 0.0002),
      amount('up', 'Rise of the outlay that can be borne', up, 'One more rupee of outlay also saves tax over the years.', (own) => near((own.npv ?? 0) / (1 - shield)), 0.0002),
      amount('more', 'Extra tax in money of today', more, 'Only the additional points count, on the taxed profit of each year.', undefined, 0.0002),
    ],
    answer: [
      {
        text: '**(a) Cash flow and NPV**',
        tables: [{ head: ['One year', '₹'], rows: [['Sales', inr(sales).slice(2)], ['Less: cash costs', inr(costs).slice(2)], ['Less: depreciation', inr(dep).slice(2)], ['**Taxed profit**', `**${inr(profit).slice(2)}**`], [`Less: tax at ${tax}%`, inr(taxed).slice(2)], ['Add: depreciation', inr(dep).slice(2)], ['**Cash flow after tax**', `**${inr(flow).slice(2)}**`]] }],
      },
      { text: `NPV: ${inr(flow)} × ${dec(A, 3)} − ${inr(outlay)} = ${inr(pv)} − ${inr(outlay)} = **${inr(npv)}**.` },
      { text: `**(b) Sales**\nEach rupee of sales that is lost costs ₹ ${dec(1 - tax / 100, 2)} after tax, or ${plain(1 - tax / 100)} × ${dec(A, 3)} = ₹ ${dec((1 - tax / 100) * A, 4)} over the life in money of today.\n${inr(npv)} ÷ ${dec((1 - tax / 100) * A, 4)} = **${inr(fall)}** a year, or ${p2((100 * fall) / sales)} of the planned sales.` },
      { text: `**(c) Outlay**\nEach extra rupee saves ${tax}% × ${dec(A, 3)} ÷ ${years} = ₹ ${dec(shield, 5)} of tax in money of today. It costs 1 − ${dec(shield, 5)} = ₹ ${dec(1 - shield, 5)}.\n${inr(npv)} ÷ ${dec(1 - shield, 5)} = **${inr(up)}**, or ${p2((100 * up) / outlay)} of the outlay.` },
      { text: `**(d) Higher tax rate**\n${rise}% × ${inr(profit)} × ${dec(A, 3)} = **${inr(more)}**.\n${inr(npv)} − ${inr(more)} = ${money(npv - more)}. **${lives ? 'The plan still pays.' : 'The plan no longer pays.'}**` },
      { text: `**(e) For the board**\nThe weakest spot is sales: a fall of ${p2((100 * fall) / sales)} is enough. The outlay has more room, partly because the state bears a share of a rise. ${lives ? `The tax plan would take ${inr(more)} of the NPV, but not all of it.` : `The tax plan alone would end the project, so it is as great a danger as weak sales.`}\n${lives && 'safe' in extra ? extra.safe : extra.say}` },
    ],
    guide: [
      step(1, `Cash flow after tax of ${inr(flow)}`),
      step(1, `NPV of ${inr(npv)}`),
      step(1, `Sales may fall by ${inr(fall)} a year, worked on sales after tax`),
      step(0.5, 'Tax saved on one more rupee of outlay, discounted'),
      step(1, `Outlay may rise by ${inr(up)}`),
      step(1, `Extra tax worth ${inr(more)} today`),
      step(0.5, lives ? 'Finding that the plan still pays' : 'Finding that the plan no longer pays'),
      step(1, 'Message to the board that names the weakest spot and a next step'),
    ],
    watch: [
      'Take depreciation off to find the tax, then add it back. It is no cash.',
      'An NPV after tax belongs with sales after tax.',
      'A dearer machine saves more tax, but only year by year. Discount the saving.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const [outlay, years, sales, costs, tax, later] = [g(/outlay of ₹ ([\d,]+)/), g(/life of (\d+) years/), g(/sales are planned at ₹ ([\d,]+)/), g(/cash costs at ₹ ([\d,]+)/), g(/Tax is (\d+)%/), g(/tax rate to (\d+)%/)];
  const p: Plan = { outlay, sales, variable: costs, fixed: 0, annuity: Number(FACTOR.exec(s.conventions[0] ?? '')?.[1]), taxPct: tax, years };
  const npv = planNpv(p);
  const w = Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
  const near3 = (id: string, x: number) => Math.abs((w[id] ?? NaN) - x) < 3;
  const later2 = planNpv({ ...p, taxPct: later });
  return near3('npv', npv) && near3('fall', (marginOf(p, 'price') * sales) / 100) && near3('up', (marginOf(p, 'outlay') * outlay) / 100) && near3('more', npv - later2) &&
    (s.answer[4]?.text ?? '').includes(later2 > 0 ? 'The plan still pays.' : 'The plan no longer pays.') &&
    agrees(s, { flow: near(sales - costs - ((sales - costs - outlay / years) * tax) / 100), npv: w.npv ?? NaN, fall: w.fall ?? NaN, up: w.up ?? NaN, more: near(((sales - costs - outlay / years) * (later - tax) * p.annuity) / 100) });
}

export const taxUnit = unitsFor('V11')(2, 'What the state bears', 'Cash flow and NPV after tax, the room in sales and outlay, and a plan to raise the tax rate', { build: patient(build, 1500), verify });
