/** V04.d1: a whole project in money terms. A rise for each line, a rent that is fixed, tax, working capital that grows, and a manager's short cut. */
import type { Rng } from '@/generators/rng';
import { cashInMoney, risingFlows, workingCapitalFlows, worthToday } from '@/engine/investment/inflation';
import { drawRates, factorsAt, pct } from '@/generators/V/V04.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { at, dot, factorText, grab, inColumn, sum } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Sharbat Drinks Ltd', thing: 'a line for fruit drinks', goods: 'crates', one: 'crate', input: 'fruit' },
  { firm: 'Chitra Paints Ltd', thing: 'a mixing plant for wall paint', goods: 'drums', one: 'drum', input: 'pigments' },
  { firm: 'Lekhan Papers Ltd', thing: 'a line for exercise books', goods: 'cartons', one: 'carton', input: 'paper' },
  { firm: 'Kalash Ceramics Ltd', thing: 'a kiln for tableware', goods: 'sets', one: 'set', input: 'clay and glaze' },
  { firm: 'Paduka Shoes Ltd', thing: 'a line for school shoes', goods: 'cartons', one: 'carton', input: 'leather' },
  { firm: 'Mishri Sweets Ltd', thing: 'a line for packed sweets', goods: 'cases', one: 'case', input: 'sugar and milk' },
] as const;
const YEARS = [0, 1, 2, 3] as const;
const whole = (xs: readonly number[]) => xs.map(near);
const signed = (x: number) => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const { real, inflation, money } = drawRates(rng);
  const units = rng.step(20_000, 60_000, 5_000);
  const price = rng.step(240, 520, 20);
  const material = Math.round((price * rng.pick([0.3, 0.34, 0.38])) / 5) * 5;
  const sales0 = units * price;
  const pay = Math.round((sales0 * rng.pick([0.16, 0.19, 0.22])) / 50_000) * 50_000;
  const rent = Math.round((sales0 * rng.pick([0.05, 0.07, 0.09])) / 50_000) * 50_000;
  const [rs, rm, rw] = [rng.int(3, 6), rng.int(6, 10), rng.int(7, 11)];
  if (rm === rw || rs === inflation) return null;
  const tax = rng.pick([25, 30]);
  const share = rng.pick([10, 15, 20]);
  const [f, fr] = [factorsAt(money, 4), factorsAt(real, 4)];
  const sales = whole(risingFlows(sales0, rs, 4));
  const mat = whole(risingFlows(units * material, rm, 4));
  const wages = whole(risingFlows(pay, rw, 4));
  const cash = sales.map((s, i) => s - at(mat, i) - at(wages, i) - rent);
  const needs = sales.map((s) => near((s * share) / 100));
  const stock = workingCapitalFlows(needs);
  const wc = near(-(at(stock, 0) + dot(stock.slice(1), f)));
  // The price at which NPV would be nil, moved up or down for a clear decision.
  const untaxed = dot(cash, f) * (1 - tax / 100) - wc;
  const level = untaxed / (1 - (tax / 400) * sum(f));
  const outlay = Math.round((level * rng.pick([0.86, 0.91, 0.95, 1.05, 1.09])) / (4 * LAKH)) * 4 * LAKH;
  const dep = outlay / 4;
  const taxes = cash.map((x) => near(((x - dep) * tax) / 100));
  if (cash.some((x) => x - dep < LAKH)) return null;
  const net = cash.map((x, i) => x - at(taxes, i));
  const pv = near(dot(net, f));
  const npv = pv - outlay - wc;
  const margin = sales0 - units * material - pay - rent;
  const flat = margin - near(((margin - dep) * tax) / 100);
  const said = near(flat * sum(fr)) - outlay;
  const gap = said - npv;
  if (Math.abs(npv) < 0.015 * outlay || said < 2 * LAKH || gap - wc < LAKH || !clean(at(cash, 0), at(net, 3), pv, wc, gap)) return null;
  const go = npv > 0;
  const row = (label: string, xs: readonly number[]) => [label, ...xs.map(inColumn)];
  return {
    prompt: {
      text: `${c.firm} can buy ${c.thing} for ${inr(outlay)}. It will be used for 4 years and then be worth nothing. For tax, its price is written off in equal parts over the 4 years. The firm would sell ${num(units)} ${c.goods} each year. The first table shows the other figures.\n\nAt the start of each year, working capital of ${share}% of the sales of that year must be in place. All of it comes back at the end of year 4. The tax rate is ${tax}%. The owners want ${real}% a year in real terms, and general inflation is ${inflation}% a year.\n\nThe manager has taken a short cut: “I use today’s prices for all years and the real rate of ${real}%. The net present value is ${inr(said)}.”\n\n(a) Which rate fits flows in money terms? Prepare the yearly cash after tax in money terms.\n(b) What does working capital cost the project in money of today?\n(c) Find the net present value and advise the firm.\n(d) Explain to the manager where the difference comes from. Name two points to check before the firm signs.`,
      tables: [
        { caption: 'Prices and costs', head: ['Item', 'At today’s prices', 'Yearly rise'], rows: [
          [`Selling price of a ${c.one}`, inr(price), `${rs}%`],
          [`Material for a ${c.one} (mainly ${c.input})`, inr(material), `${rm}%`],
          ['Wages and other cash costs, a year', inr(pay), `${rw}%`],
          ['Rent of the hall, a year', inr(rent), 'none, fixed by contract'],
        ] },
        { caption: 'Present value of ₹ 1', head: ['End of year', `At ${real}%`, `At ${pct(money)}`], rows: YEARS.map((i) => [String(i + 1), factorText(at(fr, i)), factorText(at(f, i))]) },
      ],
    },
    conventions: [
      'Amounts at today’s prices have their first rise in year 1. The start of a year is the end of the year before.',
      'The outlay is paid now. Sales, costs and tax fall at the end of their year. Work to the nearest rupee, with the factors given.',
    ],
    checkpoints: [
      amount('first', 'Cash profit of year 1 before tax', at(cash, 0), 'Raise price, material and wages once, each at its own rate. The rent stays.'),
      amount('last', 'Cash after tax in year 4', at(net, 3), 'Four rises for each line, then tax on cash profit less depreciation.', undefined, 0.001),
      amount('pv', 'Present value of the yearly cash after tax', pv, 'Cash after tax of each year × the factor at the money rate.', undefined, 0.001),
      amount('wc', 'Cost of working capital in money of today', wc, 'Now the first need, then only the rises, and at the end the whole last need comes back.', undefined, 0.002),
      amount('npv', 'Net present value (its size, without the sign)', Math.abs(npv), 'Present value of the yearly cash, less the outlay, less the cost of working capital.', (own) => Math.abs((own.pv ?? 0) - outlay - (own.wc ?? 0)), 0.002),
      amount('gap', 'Difference between the manager’s figure and yours', gap, 'Mind the sign of your own net present value.', (own) => said - (go ? 1 : -1) * (own.npv ?? 0), 0.002),
    ],
    answer: [
      {
        text: `**(a) Rate and yearly cash**\nThe lines rise at different rates, and rent and depreciation do not rise at all. So the plan is made in money terms.\nMoney rate = ${1 + real / 100} × ${1 + inflation / 100} − 1 = **${pct(money)}**.\nDepreciation: ${num(outlay)} ÷ 4 = ${inr(dep)} a year.`,
        tables: [{
          caption: 'Yearly cash in money terms (₹)',
          head: ['Line', 'Year 1', 'Year 2', 'Year 3', 'Year 4'],
          rows: [
            row(`Sales, +${rs}%`, sales),
            row(`Material, +${rm}%`, mat.map((x) => -x)),
            row(`Wages and other, +${rw}%`, wages.map((x) => -x)),
            row('Rent, fixed', YEARS.map(() => -rent)),
            row('**Cash profit before tax**', cash),
            row('Less: Depreciation', YEARS.map(() => -dep)),
            row('Taxable profit', cash.map((x) => x - dep)),
            row(`Tax at ${tax}%`, taxes),
            row('**Cash after tax**', net),
            [`Factor at ${pct(money)}`, ...f.map((x) => factorText(x))],
            row('Present value', net.map((x, i) => near(x * at(f, i)))),
          ],
        }],
      },
      { text: `Cash after tax is cash profit less tax. Depreciation is used for the tax only.\nPresent value of the yearly cash: **${inr(pv)}**.` },
      {
        text: `**(b) Working capital**\nNeeded for each year: ${share}% of its sales.`,
        tables: [{
          caption: 'Flows of working capital (₹)',
          head: ['When', 'Needed for the coming year', 'Flow', 'Factor'],
          rows: [0, 1, 2, 3, 4].map((t) => [t === 0 ? 'Now' : `End of year ${t}`, t < 4 ? num(at(needs, t)) : 'none', inColumn(at(stock, t)), t === 0 ? '1.000' : factorText(at(f, t - 1))]),
        }],
      },
      { text: `Outflows less what comes back, in money of today: **${inr(wc)}**. All of it is returned, but it earns nothing while it is tied up.` },
      { text: `**(c) Net present value and advice**\n${num(pv)} − ${num(outlay)} − ${num(wc)} = **${signed(npv)}**.\n${go ? `**Buy the line.** The owners get their ${real}% in real terms, and ${inr(npv)} on top.` : `**Do not buy the line on these terms.** The owners would not get their ${real}% in real terms. The price would have to fall, or the terms to change.`}` },
      {
        text: [
          '**(d) The manager’s short cut**',
          `Using today’s prices with the real rate is allowed only if every line rises with general prices, by ${inflation}%. Here this is not so. The figure of ${inr(said)} is ${inr(gap)} too high:`,
          `- Working capital was left out: ${inr(wc)}.`,
          `- The other ${inr(gap - wc)} lie in the yearly cash. Sales rise by ${rs}%, but material by ${rm}% and wages by ${rw}%, so the margin gets thinner. The tax saved by depreciation is a fixed sum and loses worth. The fixed rent works the other way, but this is the smaller effect.`,
          'To check before signing:',
          `- How sure is the rise of ${rm}% for ${c.input}? The firm should find the rate at which net present value is nil, and ask for a price clause or a long supply contract.`,
          `- Can the selling price really rise by ${rs}% a year without loss of sales? The plan keeps the number of ${c.goods} the same.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Money rate of ${pct(money)}, found by multiplying`),
      step(1, `Each line raised at its own rate; cash profit of year 1 ${inr(at(cash, 0))}`),
      step(0.5, 'Rent and depreciation kept level'),
      step(1, `Tax on profit after depreciation; cash after tax of year 4 ${inr(at(net, 3))}`),
      step(1, `Present value of the yearly cash ${inr(pv)}`),
      step(1, `Only the rises of working capital as flows, all of it back at the end; cost ${inr(wc)}`),
      step(1, `Net present value of ${signed(npv)}, and advice that follows from it`),
      step(1, 'Reasons for the difference to the manager’s figure, and two points to check'),
    ],
    watch: [
      'Do not raise the depreciation. It is a share of the price that is paid now.',
      'The working capital for year 1 is needed now, and it is based on the sales of year 1 with their first rise.',
      'Do not divide the net present value by a price level at the end. It is in money of today already.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [t = undefined, factors = undefined] = s.prompt.tables ?? [];
  const cell = (r: number, k: number) => Number((t?.rows[r]?.[k] ?? '').replace(/[₹,%\s]/g, ''));
  const f = (factors?.rows ?? []).map((r) => Number(r[2]));
  const [units, outlay, share, tax, said] = [grab(s, /would sell ([\d,]+) /), grab(s, /for ₹ ([\d,]+)\. It will/), grab(s, /capital of (\d+)%/), grab(s, /tax rate is (\d+)%/), grab(s, /value is ₹ ([\d,]+)\./)];
  const lines = [{ today: units * cell(0, 1), rise: cell(0, 2) }, { today: -units * cell(1, 1), rise: cell(1, 2) }, { today: -cell(2, 1), rise: cell(2, 2) }, { today: -cell(3, 1), rise: 0 }];
  // Each line is rounded for itself, as in the statement.
  const cash = YEARS.map((i) => sum(lines.map((l) => near(at(cashInMoney([l], 4), i)))));
  // Tax on the whole cash profit, less the tax that depreciation saves.
  const net = cash.map((x) => x - near((x * tax - (outlay / 4) * tax) / 100));
  // The additions of working capital are the first need times the growth of sales.
  const need = YEARS.map((i) => near((near(units * cell(0, 1) * (1 + cell(0, 2) / 100) ** (i + 1)) * share) / 100));
  const wc = near(at(need, 0) + dot([1, 2, 3].map((i) => at(need, i) - at(need, i - 1)), f) - at(need, 3) * at(f, 3));
  const pv = near(worthToday(net, f));
  const npv = pv - outlay - wc;
  return (s.answer[4]?.text ?? '').includes(npv > 0 ? '**Buy the line.**' : '**Do not buy') && agrees(s, { first: at(cash, 0), last: at(net, 3), pv, wc, npv: Math.abs(npv), gap: said - npv });
}

export const wholeUnit = wholeQuestion(unitsFor('V04')(1, 'A line of its own for every rise', 'Yearly cash in money terms, growing working capital, net present value, advice, and the fault of a short cut', { build: patient(build, 300), verify }));
