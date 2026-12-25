/** V01.d1: a whole question. A new product that takes sales from an old one: statement of cash flows, net present value and advice. */
import { workingCapitalFlows } from '@/engine/investment/projectFlows';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { RATES, amount, at, byYear, closing, dot, factorText, factorsOf, grab, near, patient, sign, signed, size, sum, tidy, yearColumn } from './V01.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Chaitali Cosmetics', fresh: 'a herbal face cream', old: 'its cold cream', soft: 'whether a rival is about to launch a cream of the same kind' },
  { firm: 'Dakshin Beverages', fresh: 'a sugar-free cola', old: 'its ordinary cola', soft: 'whether shops will give the new bottle a place on the shelf' },
  { firm: 'Panchvati Toys', fresh: 'a wooden building set', old: 'its plastic building set', soft: 'whether children and parents like the first samples' },
  { firm: 'Neelkanth Batteries', fresh: 'a battery for electric scooters', old: 'its battery for petrol scooters', soft: 'how long the new battery lasts in summer heat' },
  { firm: 'Rasoi Appliances', fresh: 'a pressure cooker with a glass lid', old: 'its steel cooker', soft: 'how safe the glass lid is after years of use' },
  { firm: 'Himgiri Stationers', fresh: 'an ink pen made of bamboo', old: 'its plastic pen', soft: 'whether bamboo of even quality can be bought all year' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick(RATES);
  const f = factorsOf(k, 4);
  const cost = rng.step(15, 36, 1) * 1_28_000;
  const scale = cost / 5;
  const sales = rng.pick([[8, 12, 11, 6], [7, 10, 12, 8], [9, 13, 10, 5], [6, 11, 13, 9]] as const).map((x) => Math.round((x * scale) / 1_00_000) * 1_00_000);
  const m = rng.pick([35, 40, 45]);
  const w = rng.pick([10, 15, 20]);
  const t = rng.pick([25, 30]);
  const small = (x: number) => Math.round((cost * x) / 10_000) * 10_000;
  const study = small(rng.pick([0.08, 0.1, 0.12]));
  const fixed = small(rng.pick([0.1, 0.12, 0.15]));
  const share = small(rng.pick([0.05, 0.06, 0.07]));
  const lost = small(rng.pick([0.06, 0.08, 0.1]));
  const rent = small(rng.pick([0.03, 0.04]));
  const price = small(rng.pick([0.1, 0.15, 0.2, 0.4]));
  const stock = workingCapitalFlows(sales, w);
  const dep = [0, 1, 2, 3].map((i) => tidy(cost * 0.25 * 0.75 ** i));
  const left = tidy(cost * 0.75 ** 4);
  const con = sales.map((s) => (s * m) / 100);
  const minus = fixed + lost + rent;
  const cash = con.map((x) => x - minus);
  const tax = cash.map((x, i) => tidy(((x - at(dep, i)) * t) / 100));
  const loss = left - price;
  const sale = tidy(price + (loss * t) / 100);
  const run = cash.map((x, i) => tidy(x - at(tax, i)));
  const flows = [at(stock, 0) - cost, ...run.map((x, i) => tidy(x + at(stock, i + 1) + (i === 3 ? sale : 0)))];
  const all = [1, ...f];
  const npv = near(dot(flows, all));
  const spare = near(Math.abs(npv) / sum(f));
  if (Math.abs(npv) < 0.03 * cost || Math.abs(npv) > 0.35 * cost || loss <= 0 || at(cash, 3) <= at(dep, 3) || !clean(...con, ...run, ...flows.slice(1), ...dep, ...tax, sale) || flows.slice(1).some((x) => x <= 0)) return null;
  const go = npv > 0;
  const rest = tidy(npv - at(flows, 1) * at(f, 0) - at(flows, 4) * at(f, 3));
  return {
    prompt: {
      text: `${c.firm} may launch ${c.fresh}. A study of the market has just cost ${inr(study)}. The facts are these:\n- A machine costs ${inr(cost)}. For tax it is written off at 25% a year on the falling value. After 4 years it is sold for ${inr(price)}.\n- Sales are planned as in the table. The contribution is ${m}% of sales.\n- New fixed costs, paid in cash, are ${inr(fixed)} a year. The accounts would also charge the product with ${inr(share)} a year of the present head office cost.\n- The firm would lose a contribution of ${inr(lost)} a year on ${c.old}.\n- The product needs a hall that is now let for ${inr(rent)} a year.\n- Before each year begins, ${w}% of its sales must be tied up in stock and debtors. All of it comes back at the end.\n- Half of the outlay would be borrowed at ${k - 1}% a year.\n\nTax is ${t}%, and the cost of capital is ${k}%.\n\n(a) Which of these figures do not belong to the cash flows, and why?\n(b) Find the working capital flows from today to the end of year 4.\n(c) Set out the cash flows after tax, year by year.\n(d) Find the net present value.\n(e) Advise the board. By how much could the yearly cash flow after tax ${go ? 'fall before the launch stops paying' : 'be better before the launch begins to pay'}? Name one point that the figures do not show.`,
      tables: [byYear([['Sales (₹)', sales], [`Factor at ${k}%`, f.map((x) => factorText(x))]], 1, 'Sales planned')],
    },
    conventions: ['Flows of a year come at its end, and tax is paid at the same time.', 'Depreciation is charged in all 4 years. What the machine then brings less than its value for tax saves tax like any other cost.', 'The firm has other profits.', 'For the annuity factor, add the factors of the table. Work to the nearest rupee.'],
    checkpoints: [
      amount('back', 'Working capital that comes back at the end of year 4', at(stock, 4), 'It is what was held for the sales of the last year.'),
      amount('dep', 'Depreciation for tax in year 3', at(dep, 2), 'Take the rate on what two years of depreciation have left.'),
      amount('f1', 'Cash flow at the end of year 1', at(flows, 1), 'Contribution less new, lost and forgone cash, less tax, and less the rise in working capital.'),
      amount('f4', 'Cash flow at the end of year 4', at(flows, 4), 'Add what the machine brings after tax and the working capital that is set free.'),
      amount('npv', 'Net present value, without its sign', Math.abs(npv), 'Take each flow with the factor of its year, and take the outlay of today off.', (own) => Math.sign(npv) * near(rest + (own.f1 ?? 0) * at(f, 0) + (own.f4 ?? 0) * at(f, 3)), 0.001),
      amount('spare', `Yearly cash flow after tax that ${go ? 'could be lost' : 'is missing'}`, spare, 'Spread the net present value over the 4 years with the sum of the factors.', (own) => near((own.npv ?? 0) / sum(f)), 0.001),
    ],
    answer: [
      { text: `**(a) Left out**\n- **Market study, ${inr(study)}:** the money is spent, with the launch or without it.\n- **Share of head office cost, ${inr(share)}:** this cost is there already and does not change.\n- **Interest on the loan:** the cost of capital of ${k}% already pays the lenders.\n\nThe lost contribution of ${inr(lost)} and the lost rent of ${inr(rent)} do belong to the launch, although no bill comes for them.` },
      {
        text: `**(b) Working capital**\nThe need for a year is ${w}% of its sales. Only the change is a flow.`,
        tables: [{
          caption: 'Working capital (₹)',
          head: ['End of year', 'Needed for the next year', 'Held so far', 'Flow'],
          rows: stock.map((x, i) => [i === 0 ? 'Today' : String(i), i < 4 ? num((at(sales, i) * w) / 100) : '—', i > 0 ? num((at(sales, i - 1) * w) / 100) : '—', x === 0 ? '—' : x < 0 ? `(${num(-x)})` : num(x)]),
        }],
      },
      {
        text: `**(c) Cash flows after tax**\nCash costs and income given up are ${num(fixed)} + ${num(lost)} + ${num(rent)} = ${inr(minus)} a year.`,
        tables: [
          byYear([['Contribution', con], ['Costs and income given up', con.map(() => minus)], ['Cash before tax', cash], ['Depreciation', dep], ['Taxable profit', cash.map((x, i) => x - at(dep, i))], [`Tax at ${t}%`, tax]], 1, 'Tax (₹)'),
          byYear([['Cash before tax', ['—', ...cash.map(num)]], ['Tax', ['—', ...tax.map((x) => `(${num(x)})`)]], ['Machine', [`(${num(cost)})`, '—', '—', '—', num(sale)]], ['Working capital', stock.map((x) => (x === 0 ? '—' : x < 0 ? `(${num(-x)})` : num(x)))], ['**Cash flow**', flows]], 0, 'Cash flows (₹); year 0 is today'),
        ],
      },
      { text: `**Sale of the machine:** after 4 years its value for tax is ${inr(left)}. It brings ${inr(price)}, so there is a loss of ${inr(loss)}, which saves tax of ${inr(tidy((loss * t) / 100))}. The firm has ${num(price)} + ${num(tidy((loss * t) / 100))} = ${inr(sale)}.` },
      {
        text: `**(d) Net present value**`,
        tables: [closing(byYear([['Cash flow (₹)', flows], [`Factor at ${k}%`, all.map((x) => factorText(x))], ['Present value (₹)', flows.map((x, i) => near(x * at(all, i)))]], 0), ['**Net present value**', '', '', `**${npv < 0 ? `(${num(-npv)})` : num(npv)}**`])],
      },
      {
        text: [
          '**(e) Advice**',
          go ? `**Launch it.** The net present value is ${inr(npv)}, after the harm to ${c.old} has been counted.` : `**Do not launch it on this plan.** The net present value is ${signed(npv)}.${npv + near((lost + rent) * (1 - t / 100) * sum(f)) > 0 ? ' Without the lost contribution and the lost rent it would look good, but these are real costs to the firm.' : ''}`,
          `**How safe is this?** ${num(Math.abs(npv))} ÷ ${factorText(sum(f))} = **${inr(spare)}** a year. ${go ? 'If the yearly cash flow after tax falls short of the plan by more than this, the launch loses money.' : 'The yearly cash flow after tax would have to be better by more than this.'} That is a contribution of ${inr(near(spare / (1 - t / 100)))} a year before tax.`,
          `**Outside the figures:** ${c.soft}. The board should also ask whether buyers of ${c.old} would go to a rival if the launch were given up. Then a part of the ${inr(lost)} is lost in any case, and the launch is better than it looks.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Study, share of head office cost and interest left out, each with its reason'),
      step(1, `Working capital as changes, with ${inr(at(stock, 4))} back at the end`),
      step(0.5, 'Lost contribution and lost rent counted in each year'),
      step(0.5, `Depreciation on the falling value, ${inr(at(dep, 2))} in year 3`),
      step(1, `Tax and cash flows of the years, with ${inr(at(flows, 1))} in year 1`),
      step(0.5, `Machine sold at a loss for tax: ${inr(sale)} in all`),
      step(1, `Net present value of ${size(npv)}, ${sign(npv)}`),
      step(1, `Clear advice: ${go ? 'launch' : 'do not launch on this plan'}, with the ${go ? 'cushion' : 'gap'} of ${inr(spare)} a year`),
      step(0.5, 'A point outside the figures that could change the advice'),
    ],
    watch: [
      'Working capital goes in before the sales of a year. The first sum belongs to today and not to year 1.',
      'Do not take interest off the flows. That would charge for the loan twice.',
      'Tax is reckoned on profit after depreciation, but depreciation itself is no payment.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [sales, f] = [yearColumn(s, 'Sales'), yearColumn(s, 'Factor')];
  const [cost, price, m, fixed, lost, rent, w, t] = [/machine costs ₹ ([\d,]+)/, /sold for ₹ ([\d,]+)/, /contribution is (\d+)%/, /paid in cash, are ₹ ([\d,]+)/, /lose a contribution of ₹ ([\d,]+)/, /now let for ₹ ([\d,]+)/, /begins, (\d+)% of its/, /Tax is (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number];
  let value = cost;
  let held = (at(sales, 0) * w) / 100;
  let npv = -cost - held;
  const seen: number[] = [];
  let third = 0;
  for (let y = 1; y <= 4; y++) {
    const charge = value / 4;
    if (y === 3) third = charge;
    value -= charge;
    const before = (at(sales, y - 1) * m) / 100 - fixed - lost - rent;
    const next = y < 4 ? (at(sales, y) * w) / 100 : 0;
    // The loss on the last day is one more deduction of year 4.
    const profit = before - charge - (y === 4 ? value - price : 0);
    const flow = before - (profit * t) / 100 + held - next + (y === 4 ? price : 0);
    if (y === 4) seen.push(held);
    held = next;
    seen.push(flow);
    npv += flow * at(f, y - 1);
  }
  const [f1, , , back, f4] = seen as [number, number, number, number, number];
  const whole = near(npv);
  return (s.answer[5]?.text ?? '').includes(whole > 0 ? '**Launch it.**' : '**Do not launch it')
    && agrees(s, { back, dep: third, f1: near(f1), f4: near(f4), npv: Math.abs(whole), spare: near(Math.abs(whole) / sum(f)) });
}

export const launchUnit = wholeQuestion(unitsFor('V01')(1, 'A new product beside an old one', 'What belongs in the sheet, working capital, a statement of cash flows, net present value and advice', { build: patient(build, 300), verify }));
