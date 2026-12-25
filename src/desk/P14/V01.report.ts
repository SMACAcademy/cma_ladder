/** V01.d4: a manager's sheet with faults. Name them, set the sheet right, and advise the board. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATES, amount, factorText, factorsOf, grab, near, patient, sign, signed, size, sum, tidy } from './V01.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Saptarishi Tents', plan: 'a line of camping tents', site: 'a shed' },
  { firm: 'Bhavani Pickles', plan: 'a plant for mango pulp', site: 'a cold room' },
  { firm: 'Narmada Cycles', plan: 'a line of electric cycles', site: 'a paint hall' },
  { firm: 'Ujjwal Candles', plan: 'a line of scented candles', site: 'a store' },
  { firm: 'Trishul Tools', plan: 'a line of garden tools', site: 'a workshop' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick(RATES);
  const n = rng.pick([4, 5, 6]);
  const f = factorsOf(k, n);
  const [a, fn] = [sum(f), f[n - 1] as number];
  const t = rng.pick([25, 30]);
  const cost = rng.step(4, 12, 1) * n * 1_00_000;
  const part = (x: number) => Math.round((cost * x) / 10_000) * 10_000;
  const [study, stock] = [part(rng.pick([0.05, 0.08])), part(rng.pick([0.15, 0.2, 0.25]))];
  const [head, interest, rent] = [part(rng.pick([0.03, 0.04])), part(rng.pick([0.05, 0.06])), part(rng.pick([0.02, 0.03, 0.05]))];
  const earn = part(rng.pick([0.34, 0.38, 0.42, 0.46, 0.5]));
  const dep = cost / n;
  const his = tidy(((earn - head - dep - interest) * (100 - t)) / 100);
  const hisNpv = near(his * a - cost - stock - study);
  const out = cost + stock;
  const tax = tidy(((earn - rent - dep) * t) / 100);
  const flow = tidy(earn - rent - tax);
  const npv = near(flow * a + stock * fn - out);
  const least = near(earn - npv / (a * (1 - t / 100)));
  if (!clean(his, flow, tax) || his <= 0 || hisNpv >= 0 || Math.abs(npv) < 0.03 * cost || Math.abs(npv) > 0.4 * cost || Math.abs(npv - hisNpv) < 10_000 || Math.abs(npv - stock * fn) < 500) return null;
  const go = npv > 0;
  return {
    prompt: {
      text: `The works manager of ${c.firm} has judged ${c.plan} and wants the board to reject it. The sheet of the manager is in the table. The plan runs for ${n} years. At the cost of capital of ${k}%, the sum of the factors for ${n} years is ${factorText(a)}, and the factor for year ${n} is ${factorText(fn)}. Tax is ${t}%.\n\nYou find out more:\n- The market study was paid three months ago.\n- The head office cost is a share of what head office costs already.\n- The stock can be sold at its cost at the end. The manager says: “It all comes back, so I did not write it down again.”\n- The plan would use ${c.site} that the firm now lets for ${inr(rent)} a year before tax. The sheet says nothing about it.\n- The machine is worthless at the end. For tax it is written off in equal amounts over the ${n} years, as in the sheet.\n\n(a) List the faults of the sheet. Say for each whether it makes the plan look better or worse.\n(b) Set the yearly cash flow right.\n(c) Find the correct net present value.\n(d) How low may the yearly cash profit before tax be for the plan to pay? The sheet has ${inr(earn)}.\n(e) What do you tell the board?`,
      tables: [{
        caption: 'The manager’s sheet',
        head: ['Line', '₹'],
        rows: [
          ['Machine', num(cost)], ['Stock', num(stock)], ['Market study', num(study)], ['**Outlay**', `**${num(cost + stock + study)}**`],
          ['Cash profit of a year before tax', num(earn)], ['Less: Head office cost', num(head)], ['Less: Depreciation', num(dep)], ['Less: Interest on the loan for the machine', num(interest)],
          [`Profit after tax of ${t}%, taken as yearly flow`, num(his)], ['**Net present value**', `**(${num(-hisNpv)})**`],
        ],
      }],
    },
    conventions: ['Flows of a year come at its end, and tax is paid at the same time. The firm has other profits.', 'The market study has no tax effect that is still open.', 'Work to the nearest rupee.'],
    checkpoints: [
      amount('out', 'Correct outlay of today', out, 'Which of the three sums can the board still decide on?'),
      amount('tax', 'Correct tax of a year', tax, 'Tax falls on the cash profit less lost rent and depreciation.'),
      amount('flow', 'Correct yearly cash flow', flow, 'Take the tax off the cash. Depreciation is no payment.', (own) => earn - rent - (own.tax ?? 0)),
      amount('npv', 'Correct net present value, without its sign', Math.abs(npv), 'The stock comes back on the last day.', (own) => Math.sign(npv) * near((own.flow ?? 0) * a + stock * fn - (own.out ?? 0)), 0.001),
      amount('least', 'Least yearly cash profit before tax', least, 'Turn the net present value into a yearly sum, and then into one before tax.', (own) => near(earn - (Math.sign(npv) * (own.npv ?? 0)) / (a * (1 - t / 100))), 0.0005),
    ],
    answer: [
      {
        text: '**(a) Faults**',
        tables: [{
          head: ['Fault', 'Why it is one', 'The plan looks'],
          rows: [
            ['Market study in the outlay', 'It is paid, whatever the board decides', 'Worse'],
            ['Head office cost', 'The cost does not change with the plan', 'Worse'],
            ['Depreciation taken off and not added back', 'It is no payment. The machine is in the outlay already', 'Worse'],
            ['Interest taken off', `The rate of ${k}% already pays the lenders`, 'Worse'],
            ['Return of the stock left out', `It brings cash in year ${n}, though less in money of today`, 'Worse'],
            ['Lost rent left out', 'The firm gives it up because of the plan', 'Better'],
          ],
        }],
      },
      { text: `**(b) Yearly cash flow**\nCash profit less lost rent: ${num(earn)} − ${num(rent)} = ${inr(earn - rent)}.\nTax: ${t}% of (${num(earn - rent)} − ${num(dep)}) = **${inr(tax)}**.\nCash flow: ${num(earn - rent)} − ${num(tax)} = **${inr(flow)}**, and not ${inr(his)}.` },
      {
        text: '**(c) Net present value**',
        tables: [{
          head: ['Line', 'Working', '₹'],
          rows: [
            ['Yearly cash flow', `${num(flow)} × ${factorText(a)}`, num(near(flow * a))],
            ['Stock sold at the end', `${num(stock)} × ${factorText(fn)}`, num(near(stock * fn))],
            ['Less: Outlay without the study', `${num(cost)} + ${num(stock)}`, num(out)],
            ['**Net present value**', '', `**${npv < 0 ? `(${num(-npv)})` : num(npv)}**`],
          ],
        }],
      },
      { text: `**(d) Least cash profit**\n${size(npv)} ÷ ${factorText(a)} = ${inr(near(Math.abs(npv) / a))} a year after tax, or ${inr(near(Math.abs(npv) / a / (1 - t / 100)))} before tax. The plan pays from a cash profit of ${num(earn)} ${go ? '−' : '+'} ${num(near(Math.abs(npv) / a / (1 - t / 100)))} = about **${inr(least)}** a year.` },
      {
        text: [
          '**(e) To the board**',
          go
            ? `**Accept the plan.** Set right, its net present value is ${inr(npv)}, and not ${signed(hisNpv)}. Five of the six faults made it look worse than it is.`
            : `**Reject the plan, but not for the manager’s reasons.** Set right, its net present value is ${signed(npv)}, and not ${signed(hisNpv)}. The gap is much smaller than the sheet says, so the plan is worth another look if cash profit can be raised to ${inr(least)}.`,
          go ? `The cash profit of a year may fall from ${inr(earn)} to ${inr(least)} before the plan stops paying. The board should ask how sure the ${inr(earn)} is, and whether the stock can really be sold at cost.` : `The board should ask whether ${c.site} could be found elsewhere at less than ${inr(rent)} a year, and whether so much stock is needed.`,
          'The manager should be shown each fault, so that the next sheet starts from cash and not from profit.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Sunk study, unchanged head office cost and interest taken out, each with its reason'),
      step(1, 'Depreciation, return of the stock and lost rent named as faults, with the direction of each'),
      step(0.5, `Correct outlay of ${inr(out)}`),
      step(1, `Correct yearly cash flow of ${inr(flow)}`),
      step(1, `Net present value of ${size(npv)}, ${sign(npv)}, with the stock coming back in year ${n}`),
      step(1, `Least cash profit of ${inr(least)}, before tax`),
      step(1, `Clear advice: ${go ? 'accept' : 'reject, but for the right reasons'}`),
      step(0.5, 'A sensible question on how safe the figures are'),
    ],
    watch: [
      'The lost rent is taxed income. Its loss lowers the tax too.',
      'If depreciation is taken off the flows and the machine stands in the outlay, the machine is paid for twice.',
      'A wrong sheet can still lead to the right advice. Check the result, and not only the faults.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (x: RegExp) => Number((s.prompt.tables?.[0]?.rows.find((r) => x.test(r[0] ?? ''))?.[1] ?? '').replace(/[,*()]/g, ''));
  const [cost, stock, study, earn, head, dep, interest, his] = [/^Machine/, /^Stock/, /^Market/, /^Cash profit/, /Head office/, /Depreciation/, /Interest/, /^Profit after/].map(cell) as [number, number, number, number, number, number, number, number];
  const [n, a, fn, t, rent] = [/runs for (\d) years/, /years is (\d\.\d+)/, /year \d is (\d\.\d+)/, /Tax is (\d+)%/, /now lets for ₹ ([\d,]+)/].map((x) => grab(s, x)) as [number, number, number, number, number];
  // From the manager's flow to the right one, fault by fault.
  const share = 1 - t / 100;
  const flow = his + (head + interest - rent) * share + dep;
  const npv = near(flow * a + stock * fn - cost - stock);
  const least = s.checkpoints.find((c) => c.id === 'least')?.value ?? 0;
  const atLeast = (least - rent) * share + (dep * t) / 100;
  return Math.abs(cost / n - dep) < 0.01 && cell(/Outlay/) === cost + stock + study
    && Math.abs(atLeast * a + stock * fn - cost - stock) <= a
    && (s.answer[4]?.text ?? '').includes(npv > 0 ? '**Accept the plan.**' : '**Reject the plan')
    && agrees(s, { out: cost + stock, tax: near(earn - rent - flow), flow: near(flow), npv: Math.abs(npv), least: near(earn - npv / (a * share)) });
}

export const reportUnit = unitsFor('V01')(4, 'A sheet with six faults', 'Faults and their direction, the right cash flow, net present value, the least cash profit, and a word to the board', { build: patient(build, 300), verify });
