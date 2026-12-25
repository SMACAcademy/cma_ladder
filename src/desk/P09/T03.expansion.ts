/** T03.d3: an extension judged against the base case: extra units, extra cash flows, and their present value over four years. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { pickDearWorks } from '@/generators/T/T03.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const PV = [0.909, 0.826, 0.751, 0.683];
const YEARS = ['2027', '2028', '2029', '2030'];

function build(rng: Rng): DeskSheet | null {
  const w = pickDearWorks(rng);
  const got = drawUntil(() => {
    const cap = 1000 * rng.int(15, 40);
    const plus = 1000 * rng.int(8, 14);
    let d = cap + 1000 * rng.int(2, 4);
    const demand = [d];
    for (let i = 1; i < 4; i++) demand.push((d += 1000 * rng.int(2, 5)));
    const extra = demand.map((x) => Math.min(x, cap + plus) - cap);
    if (!(extra[2] as number < plus && (demand[3] as number) > cap + plus)) return null;
    const c = 10 * rng.int(6, 20);
    const fixed = 10_000 * rng.int(5, 15);
    const flows = extra.map((x) => x * c - fixed);
    const pv = flows.map((f, i) => Math.round((f * (PV[i] as number)) * 1000) / 1000);
    const total = Math.round(add(pv) * 1000) / 1000;
    if ((flows[0] as number) < 50_000 || !pv.every(Number.isInteger)) return null;
    const price = 50_000 * Math.round((total * rng.pick([0.7, 0.8, 0.9])) / 50_000);
    return total - price > 20_000 ? { cap, plus, demand, extra, c, fixed, flows, pv, total, price } : null;
  });
  if (!got) return null;
  const { cap, plus, demand, extra, c, fixed, flows, pv, total, price } = got;
  const npv = total - price;
  return {
    prompt: {
      text: `${w.firm} can make ${count(cap)} units of its ${w.goods} a year, and all of them are sold. An extension for ${inr(price)}, paid at the end of 2026, would add capacity for ${count(plus)} units a year from January 2027 on. The table gives the demand that is expected. A unit gives a contribution of ${inr(c)}. The extension costs ${inr(fixed)} a year in cash for wages and rent.\n\n(a) What is the base case, and how many extra units does the extension allow the firm to sell in each year?\n(b) Work out the extra cash flow of each year.\n(c) Find the net present value of the extension at 10%, and advise the firm.\n(d) Name one point, apart from these figures, that the firm should look at before it decides.`,
      tables: [{ head: ['Year', 'Demand (units)', 'Present value of ₹ 1 at 10%'], rows: demand.map((x, i) => [YEARS[i] as string, count(x), toDecimals(PV[i] as number, 3)]) }],
    },
    conventions: ['Cash flows of a year count as received at its end. Leave out taxes and any value left after 2030.', 'Nothing is made for stock.'],
    checkpoints: [
      unitCheck('first', 'Extra units sold in 2027', extra[0] as number, 'Demand less the units that are sold without the extension.'),
      unitCheck('last', 'Extra units sold in 2030', extra[3] as number, 'Can the extended works meet the whole demand?'),
      rupeeCheck('flowFirst', 'Extra cash flow of 2027', flows[0] as number, 'Extra units × contribution, less the yearly cash cost.', (o) => (o.first ?? 0) * c - fixed),
      rupeeCheck('flowLast', 'Extra cash flow of 2030', flows[3] as number, 'Extra units × contribution, less the yearly cash cost.', (o) => (o.last ?? 0) * c - fixed),
      rupeeCheck('pv', 'Present value of the four cash flows', total, 'Multiply each cash flow by its factor, then add.', (o) => (pv[1] as number) + (pv[2] as number) + (o.flowFirst ?? 0) * 0.909 + (o.flowLast ?? 0) * 0.683),
      rupeeCheck('npv', 'Net present value of the extension', npv, 'Take off what the extension costs at the start.', (o) => (o.pv ?? 0) - price),
    ],
    answer: [
      { text: `**(a) Base case and extra units**\nThe base case is the firm without the extension. It goes on selling ${count(cap)} units a year. With the extension it can make ${count(cap)} + ${count(plus)} = ${count(cap + plus)} units.` },
      {
        text: '',
        tables: [
          {
            caption: 'Extra units and extra cash flows',
            head: ['Year', 'Demand', 'Sold with the extension', 'Extra units', 'Extra contribution', 'Less cash cost', 'Extra cash flow'],
            rows: demand.map((x, i) => [YEARS[i] as string, count(x), count(Math.min(x, cap + plus)), count(extra[i] as number), inr((extra[i] as number) * c), inr(fixed), `**${inr(flows[i] as number)}**`]),
          },
        ],
      },
      { text: `**(b) How a cash flow is found**\nFor 2027: ${count(extra[0] as number)} × ${inr(c)} = ${inr((extra[0] as number) * c)}, less ${inr(fixed)}, gives ${inr(flows[0] as number)}. In 2030, demand is above the new capacity, so only ${count(extra[3] as number)} extra units can be sold.` },
      {
        text: '**(c) Net present value**',
        tables: [
          {
            caption: 'Present values at 10%',
            head: ['Year', 'Extra cash flow', 'Factor', 'Present value'],
            rows: [...flows.map((f, i) => [YEARS[i] as string, inr(f), toDecimals(PV[i] as number, 3), inr(pv[i] as number)]), ['**Together**', '', '', `**${inr(total)}**`], ['Less price of the extension', '', '', inr(price)], ['**Net present value**', '', '', `**${inr(npv)}**`]],
          },
        ],
      },
      { text: `The net present value is above nil, so the extension is worth its price. The firm should go ahead, if the demand figures can be trusted.` },
      { text: `**(d) Other points**\nOne of these is enough: how sure the demand is, as most of the cash comes in the later years; whether a smaller step or a subcontractor could close the gap; whether skilled staff and materials can be found; how rivals will react; and that the works is too small again in 2030.` },
    ],
    guide: [
      step(1, `Base case: ${count(cap)} units a year are sold without the extension`),
      step(1, 'Extra units of 2027 to 2029: demand less the base case'),
      step(1, `Extra units of 2030 held at the new capacity: ${count(extra[3] as number)}`),
      step(1, 'Four extra cash flows, after the yearly cash cost'),
      step(1, `Present values with the right factors: ${inr(total)} together`),
      step(1, `Net present value of ${inr(npv)}, and advice that follows from it`),
      step(1, 'One further point that fits the case'),
    ],
    watch: [
      'Units that are sold anyway are no gain of the extension.',
      'Check each year whether the extended works can meet the demand.',
      'The price is paid at the start, so it is not discounted.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [d, f] = [printedColumn(s, 1), printedColumn(s, 2).map((_, i) => Number(s.prompt.tables?.[0]?.rows[i]?.[2]))];
  const [cap, plus, price, c, cost] = [grab(s, /can make ([\d,]+) units/), grab(s, /capacity for ([\d,]+) units/), grab(s, /extension for ₹ ([\d,]+),/), grab(s, /contribution of ₹ ([\d,]+)/), grab(s, /costs ₹ ([\d,]+) a year/)];
  /** Cash of a year with a given capacity, before the cost of the extension. */
  const cash = (x: number, k: number) => Math.min(x, k) * c;
  const flows = d.map((x) => cash(x, cap + plus) - cash(x, cap) - cost);
  const pv = flows.reduce((t, x, i) => t + x * (f[i] as number), 0);
  const extra = (i: number) => ((flows[i] as number) + cost) / c;
  return d.length === 4 && agrees(s, { first: extra(0), last: extra(3), flowFirst: flows[0] as number, flowLast: flows[3] as number, pv, npv: pv - price });
}

export const expansionUnit = unitsFor('T03')(3, 'An extension against the base case', 'Extra units and cash flows of four years, held at the new capacity, and their net present value', { build, verify });
