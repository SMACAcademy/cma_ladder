/** C47.d1, C47.d2 and C47.d4: economic value added from first figures, two divisions before and after research is treated as an investment, and EVA when only the financial leverage tells the profit. */
import { toDecimals } from '@/engine/math/round';
import { costOfEquity, debtAfterTax, eva, wacc } from '@/engine/costing/divisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, rupeeCheck, statement } from '../P08/C22.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C47');
const txt = (x: number) => String(Math.round(x * 100) / 100);

// ---------------------------------------------------------------- d1

/** Rates that need no rounding: cost of equity, loan after tax and their average are all whole. */
const RATES = [[10, 30], [8, 25], [12, 25], [10, 20], [15, 20]].flatMap(([interest, tax]) => [6, 7, 8].flatMap((rf) => [12, 13, 14, 15, 16].flatMap((rm) => [0.8, 1.2, 1.25, 1.5].flatMap((beta) => [50, 60, 75, 80].map((w) => {
  const ke = costOfEquity(rf, beta, rm);
  const kd = debtAfterTax(interest as number, tax as number);
  return { interest: interest as number, tax: tax as number, rf, rm, beta, w, ke, kd, k: wacc([{ amount: w, cost: ke }, { amount: 100 - w, cost: kd }]) };
}))))).filter((x) => [x.ke, x.kd, x.k].every((v) => Math.abs(v - Math.round(v)) < 1e-9) && x.ke > x.interest && x.ke <= 20)
  .map((x) => ({ ...x, ke: Math.round(x.ke), kd: Math.round(x.kd), k: Math.round(x.k) }));

function buildEva(rng: Rng): DeskSheet | null {
  const p = rng.pick(RATES);
  const capital = rng.step(60_00_000, 2_40_00_000, 20_00_000);
  const equity = (capital * p.w) / 100;
  const debt = capital - equity;
  const charge = (capital * p.k) / 100;
  const pbit = rng.step(12_00_000, 72_00_000, 1_00_000);
  const nopat = (pbit * (100 - p.tax)) / 100;
  const value = eva(nopat, capital, p.k);
  const interest = (debt * p.interest) / 100;
  const net = ((pbit - interest) * (100 - p.tax)) / 100;
  if (!clean(equity, debt, charge, nopat, interest, net) || value < 1_00_000 || value > nopat * 0.5) return null;
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `The figures of ${firm} for the year ended 31 March 2026 are given below. The rate on government bonds is ${p.rf}%, the expected return of the share market ${p.rm}%, and the beta of the shares of the company ${p.beta}. The rate of income tax is ${p.tax}%.\n\n(a) Find the cost of equity, the cost of the loan after tax and the weighted average cost of capital.\n(b) Find the economic value added (EVA) of the year.\n(c) Find the net profit. The directors say that the whole net profit is new wealth for the shareholders. Do you agree?`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [['Profit before interest and tax', inr(pbit)], ['Shareholders’ funds', inr(equity)], [`${p.interest}% loan`, inr(debt)]] }],
    },
    conventions: ['Find the cost of equity by the capital asset pricing model.', 'Weigh the two sources by the amounts given. They did not change during the year.', 'Interest is allowed as an expense for income tax.'],
    checkpoints: [
      percentCheck('ke', 'Cost of equity', p.ke, 'Beta applies to the market return less the rate on bonds.'),
      percentCheck('k', 'Weighted average cost of capital', p.k, 'Weigh the cost of equity and the after-tax cost of the loan by their amounts.'),
      rupeeCheck('nopat', 'Operating profit after tax', nopat, 'Take the tax off the profit before interest.', undefined, 0),
      rupeeCheck('eva', 'Economic value added', value, 'Charge the average cost on all the capital.', (own) => (own.nopat ?? 0) - (capital * (own.k ?? 0)) / 100),
      rupeeCheck('net', 'Net profit', net, 'Now interest comes off, and then tax.', (own) => (own.nopat ?? 0) - (debt * p.kd) / 100),
    ],
    answer: [
      {
        text: [
          '**(a) Cost of capital**',
          `- Cost of equity: ${p.rf}% + ${p.beta} × (${p.rm}% − ${p.rf}%) = ${p.rf}% + ${txt(p.beta * (p.rm - p.rf))}% = **${p.ke}%**`,
          `- Cost of the loan after tax: ${p.interest}% × (1 − ${p.tax}%) = **${p.kd}%**`,
          `- Weights: equity ${p.w}%, loan ${100 - p.w}%`,
          `- Weighted average cost of capital: ${p.ke}% × ${p.w}% + ${p.kd}% × ${100 - p.w}% = **${p.k}%**`,
        ].join('\n'),
      },
      {
        text: '**(b) Economic value added**',
        tables: [statement('Economic value added for the year ended 31 March 2026 (₹)', ['Amount'], [
          ['Profit before interest and tax', pbit],
          [`Less: income tax at ${p.tax}%`, pbit - nopat],
          ['Operating profit after tax', nopat],
          [`Less: capital charge, ${p.k}% of ${num(capital)}`, charge],
          ['**Economic value added**', value],
        ])],
      },
      {
        text: [
          '**(c) Net profit and value**',
          `Interest: ${p.interest}% of ${inr(debt)} = ${inr(interest)}. Net profit: (${inr(pbit)} − ${inr(interest)}) × ${100 - p.tax}% = **${inr(net)}**.`,
          `The directors are not right. The net profit has paid the lenders but not the shareholders. At the same risk these could have earned ${p.ke}% of ${inr(equity)} = ${inr((equity * p.ke) / 100)} elsewhere. Only the rest, ${inr(net)} − ${inr((equity * p.ke) / 100)} = ${inr(value)}, is new wealth. This is the EVA found in (b).`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost of equity: ${p.ke}%`),
      step(1, `Cost of the loan after tax: ${p.kd}%`),
      step(1, `Weighted average cost of capital: ${p.k}%`),
      step(1, `Operating profit after tax: ${inr(nopat)}`),
      step(1, `Capital charge of ${inr(charge)} and EVA of ${inr(value)}`),
      step(1, `Net profit: ${inr(net)}`),
      step(1, 'Disagrees, because the net profit does not cover what the shareholders could earn elsewhere'),
    ],
    watch: [
      `The market return of ${p.rm}% is not the premium. Take the rate on bonds off first.`,
      'EVA starts from the profit **before** interest. If you take interest off as well, the lenders are paid twice.',
      'Use part (c) to check part (b): net profit less the cost of the shareholders’ funds must give the same EVA.',
    ],
  };
}

function verifyEva(s: DeskSheet): boolean {
  const [rf, rm, beta, tax] = [grab(s, /bonds is (\d+)%/), grab(s, /market (\d+)%/), grab(s, /company ([\d.]+)\. The rate/), grab(s, /tax is (\d+)%/)];
  const loan = s.prompt.tables?.[0]?.rows[2]?.[0] ?? '';
  const [pbit, e, d] = [figure(s, 'Profit before interest and tax'), figure(s, 'Shareholders’ funds'), figure(s, loan)];
  const ke = rf * (1 - beta) + rm * beta;
  const net = (pbit - (d * parseInt(loan, 10)) / 100) * (1 - tax / 100);
  const value = net - (e * ke) / 100;
  const nopat = pbit * (1 - tax / 100);
  return agrees(s, { ke, k: (100 * (nopat - value)) / (e + d), nopat, eva: value, net });
}

export const evaUnit = unitOf(1, 'EVA from the cost of equity to the net profit', 'Cost of capital, economic value added and a comment on the net profit', { build: buildEva, verify: verifyEva });

// ---------------------------------------------------------------- d2

const PAIRS = [['Vaccines', 'Syringes'], ['Seeds', 'Sprayers'], ['Software', 'Printers'], ['Batteries', 'Torches'], ['Dyes', 'Buckets']] as const;

function buildResearch(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick(PAIRS);
  const [k, years] = [rng.pick([10, 12, 15]), rng.pick([4, 5])];
  const research = rng.step(8_00_000, 24_00_000, 2_00_000);
  const part = research / years;
  const ca = rng.step(40_00_000, 90_00_000, 5_00_000);
  const cb = rng.step(40_00_000, 90_00_000, 5_00_000);
  const [before1, before2] = [rng.step(1_00_000, 4_00_000, 50_000), rng.step(3_00_000, 8_00_000, 50_000)];
  const [na, nb] = [before1 + (ca * k) / 100, before2 + (cb * k) / 100];
  const after1 = eva(na + research - part, ca + research, k);
  if (!clean(part, na, nb, after1, (research * k) / 100) || before2 < before1 + 1_00_000 || after1 < before2 + 50_000 || ca === cb) return null;
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `${firm} has two divisions. The head of the division with the higher economic value added (EVA) receives a bonus. The cost of capital of both divisions is ${k}%. At the start of the year the ${a} division spent ${inr(research)} on research, and all of it was charged against this year’s profit. The ${b} division does no research. The figures are given below.\n\n(a) Find the EVA of each division from these figures. Who gets the bonus?\n(b) The research will bring sales for ${years} years. Find the EVA of the ${a} division again if the research is treated as an investment and written off evenly over ${years} years.\n(c) Which way of working should the company use for its bonus, and why? Name one difficulty.`,
      tables: [{ head: ['Particulars', a, b], rows: [['Operating profit after tax', inr(na), inr(nb)], ['Capital employed at the start of the year', inr(ca), inr(cb)]] }],
    },
    conventions: ['The profits are after the charge for research. The income tax of the year does not change through the adjustment.', 'Charge for the capital at the start of the year. In (b), add the research to it in full.'],
    checkpoints: [
      rupeeCheck('eva1', `EVA of ${a} as reported`, before1, `Take ${k}% of the capital from the profit.`),
      rupeeCheck('eva2', `EVA of ${b}`, before2, `Take ${k}% of the capital from the profit.`),
      rupeeCheck('profit', `Adjusted profit of ${a}`, na + research - part, `Add the research back, and take off one part in ${years}.`, undefined, 0),
      rupeeCheck('charge', `Adjusted capital charge of ${a}`, ((ca + research) * k) / 100, 'The research now belongs to the capital.', undefined, 0),
      rupeeCheck('adj', `Adjusted EVA of ${a}`, after1, 'Adjusted profit less adjusted charge.', (own) => (own.profit ?? 0) - (own.charge ?? 0)),
      rupeeCheck('gain', `Rise in the EVA of ${a} through the adjustment`, after1 - before1, 'Compare the two figures of the same division.', (own) => (own.adj ?? 0) - (own.eva1 ?? 0)),
    ],
    answer: [
      {
        text: '**(a) As reported**',
        tables: [statement('EVA with research charged at once (₹)', [a, b], [
          ['Operating profit after tax', na, nb],
          [`Less: capital charge at ${k}%`, (ca * k) / 100, (cb * k) / 100],
          ['**Economic value added**', before1, before2],
        ])],
      },
      { text: `The head of ${b} gets the bonus, with ${inr(before2)} against ${inr(before1)}.` },
      {
        text: `**(b) Research treated as an investment**\nCharge of this year: ${inr(research)} ÷ ${years} = ${inr(part)}.`,
        tables: [statement(`Adjusted EVA of ${a} (₹)`, ['Amount'], [
          ['Operating profit after tax as reported', na],
          ['Add: research charged', research],
          ['Less: part written off this year', part],
          ['Adjusted operating profit after tax', na + research - part],
          [`Less: capital charge, ${k}% of ${num(ca + research)}`, ((ca + research) * k) / 100],
          ['**Adjusted economic value added**', after1],
        ])],
      },
      { text: `The EVA of ${a} rises by ${inr(after1 - before1)} to ${inr(after1)}. It is now higher than the ${inr(before2)} of ${b}.` },
      {
        text: [
          '**(c) Recommendation**',
          `The company should use the adjusted figure. The research serves ${years} years, so one year should not bear all of it. With the reported figure a head could win the bonus simply by stopping research, and the company would pay for that later. The adjustment also adds the research to the capital, so it still has to earn its cost.`,
          `One difficulty: nobody knows whether the research will really bring sales for ${years} years. If it fails, the rest must be written off at once. More adjustments would also make the figure harder to explain.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `EVA as reported: ${inr(before1)} for ${a} and ${inr(before2)} for ${b}`),
      step(0.5, `Bonus goes to the head of ${b}`),
      step(1, `Part written off, ${inr(part)}, and adjusted profit of ${inr(na + research - part)}`),
      step(1, `Capital with the research, and a charge of ${inr(((ca + research) * k) / 100)}`),
      step(1, `Adjusted EVA of ${inr(after1)}`),
      step(0.5, `Says that ${a} now leads`),
      step(1, 'Recommends the adjusted figure, with a reason that looks beyond this year'),
      step(1, 'A real difficulty, such as the unknown life of the research'),
    ],
    watch: [
      'Two things change in (b): the profit **and** the capital. Many answers forget the second.',
      `The profit goes up by the research less one part in ${years}, not by the whole amount.`,
      'In (c), give a reason and a difficulty. A bare “use the adjusted figure” earns little.',
    ],
  };
}

function verifyResearch(s: DeskSheet): boolean {
  const k = grab(s, /divisions is (\d+)%/) / 100;
  const r = grab(s, /spent ₹ ([\d,]+) on research/);
  const y = grab(s, /evenly over (\d) years/);
  const [p1, p2] = [1, 2].map((c) => figure(s, 'Operating profit after tax', c)) as [number, number];
  const [c1, c2] = [1, 2].map((c) => figure(s, 'Capital employed at the start of the year', c)) as [number, number];
  const gain = r - r / y - r * k;
  const eva1 = p1 - k * c1;
  return eva1 < p2 - k * c2 && eva1 + gain > p2 - k * c2 && agrees(s, { eva1, eva2: p2 - k * c2, profit: p1 + r - r / y, charge: k * (c1 + r), adj: eva1 + gain, gain });
}

export const researchUnit = unitOf(2, 'Two divisions: research as an investment', 'EVA as reported and adjusted, and a fair basis for a bonus', { build: buildResearch, verify: verifyResearch });

// ---------------------------------------------------------------- d4

function buildLeverage(rng: Rng): DeskSheet | null {
  const l = rng.pick([1.2, 1.25, 1.4, 1.5, 1.6]);
  const [rate, tax, ke] = [rng.pick([8, 10, 12]), rng.pick([20, 25, 30]), rng.pick([14, 15, 16, 17.5, 18])];
  const shares = rng.step(20_00_000, 80_00_000, 5_00_000);
  const reserves = rng.step(10_00_000, 60_00_000, 5_00_000);
  const debt = rng.step(20_00_000, 90_00_000, 5_00_000);
  const equity = shares + reserves;
  const interest = (debt * rate) / 100;
  const left = Math.round(interest / (l - 1));
  const pbit = left + interest;
  const nopat = (pbit * (100 - tax)) / 100;
  const charges = [(equity * ke) / 100, (debt * debtAfterTax(rate, tax)) / 100] as const;
  // Exact rupees once `clean` has passed them: products such as 5.6% leave a trace in the last binary place.
  const [own, lent] = [Math.round(charges[0]), Math.round(charges[1])];
  const value = nopat - own - lent;
  if (!clean(left, nopat, ...charges) || Math.abs(pbit / left - l) > 1e-9 || value < 50_000 || value > nopat * 0.6) return null;
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `The accounts of ${firm} are not complete. The figures below are known. The financial leverage is ${l} times, the shareholders expect ${ke}%, and the rate of income tax is ${tax}%.\n\n(a) Find the interest of the year and the profit before interest and tax.\n(b) Find the economic value added (EVA) of the year.\n(c) Name two ways in which the company could raise its EVA, with a short reason for each.`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [['Share capital', inr(shares)], ['Reserves and surplus', inr(reserves)], [`${rate}% debentures`, inr(debt)]] }],
    },
    conventions: ['Financial leverage = profit before interest and tax ÷ profit after interest but before tax.', 'Weigh share capital, reserves and debentures by the amounts given. They did not change during the year.', 'Interest is allowed as an expense for income tax.'],
    checkpoints: [
      rupeeCheck('interest', 'Interest on the debentures', interest, `${rate}% of the debentures.`, undefined, 0),
      rupeeCheck('pbit', 'Profit before interest and tax', pbit, `Profit after interest is interest ÷ (${l} − 1). Then add the interest.`, (o) => ((o.interest ?? 0) * l) / (l - 1)),
      rupeeCheck('nopat', 'Operating profit after tax', nopat, `Take ${tax}% off the profit before interest.`, (o) => ((o.pbit ?? 0) * (100 - tax)) / 100),
      rupeeCheck('charge', 'Capital charge', own + lent, 'Reserves belong to the shareholders and cost as much as share capital. The debentures cost their rate less the tax saved.'),
      rupeeCheck('eva', 'Economic value added', value, 'Operating profit after tax less the charge for all capital.', (o) => (o.nopat ?? 0) - (o.charge ?? 0)),
    ],
    answer: [
      {
        text: [
          '**(a) Interest and profit**',
          `- Interest: ${rate}% of ${inr(debt)} = **${inr(interest)}**`,
          `- Let the profit after interest be P. Then (P + ${num(interest)}) ÷ P = ${l}, so P = ${num(interest)} ÷ ${txt(l - 1)} = ${inr(left)}.`,
          `- Profit before interest and tax: ${inr(left)} + ${inr(interest)} = **${inr(pbit)}**`,
          `- Check: ${num(pbit)} ÷ ${num(left)} = ${l}.`,
        ].join('\n'),
      },
      {
        text: '**(b) Economic value added**',
        tables: [
          statement('Cost of capital (₹)', ['Amount', 'Cost', 'Charge'], [
            ['Share capital and reserves', equity, `${ke}%`, own],
            [`Debentures: ${rate}% × (1 − ${tax}%)`, debt, `${txt(debtAfterTax(rate, tax))}%`, lent],
            ['**Total**', equity + debt, '', own + lent],
          ]),
          statement('Economic value added of the year (₹)', ['Amount'], [
            ['Profit before interest and tax', pbit],
            [`Less: income tax at ${tax}%`, pbit - nopat],
            ['Operating profit after tax', nopat],
            ['Less: capital charge', own + lent],
            ['**Economic value added**', value],
          ]),
        ],
      },
      { text: `The weighted average cost of capital is ${num(own + lent)} ÷ ${num(equity + debt)} = ${toDecimals(wacc([{ amount: equity, cost: ke }, { amount: debt, cost: debtAfterTax(rate, tax) }]), 2)}%. A charge at this rate on all the capital gives the same result.` },
      {
        text: [
          '**(c) Two ways to a higher EVA**',
          '1. **More profit from the same capital:** less waste, better prices or fuller use of the machines raise the operating profit, and the charge stays the same.',
          '2. **Capital out of poor uses:** idle stock, spare land and weak products are given up where they earn less than their capital costs. The charge then falls by more than the profit.',
          'New projects that earn more than the cost of capital, or a cheaper mix of funds, are equally good answers.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Interest: ${inr(interest)}`),
      step(1, `Profit before interest and tax from the leverage: ${inr(pbit)}`),
      step(1, `Operating profit after tax: ${inr(nopat)}`),
      step(1, `Charge for all capital, reserves included and the debentures after tax: ${inr(own + lent)}`),
      step(1, `EVA: ${inr(value)}`),
      step(1, 'First way to raise EVA, with a reason'),
      step(1, 'Second way to raise EVA, with a reason'),
    ],
    watch: [
      'The leverage links two profits. Interest is the gap between them, not the profit times the leverage.',
      'Reserves are not free money. They belong to the shareholders and cost as much as share capital.',
      'Start EVA from the profit **before** interest. The charge for the debentures pays the lenders.',
    ],
  };
}

function verifyLeverage(s: DeskSheet): boolean {
  const [l, ke, tax] = [grab(s, /leverage is ([\d.]+) times/), grab(s, /expect ([\d.]+)%/), grab(s, /tax is (\d+)%/)];
  const loan = s.prompt.tables?.[0]?.rows[2]?.[0] ?? '';
  const [c, r, d] = [figure(s, 'Share capital'), figure(s, 'Reserves and surplus'), figure(s, loan)];
  const interest = (d * parseInt(loan, 10)) / 100;
  const pbit = interest / (1 - 1 / l);
  // From the net profit: what is left after the shareholders have been paid for.
  const value = (pbit - interest) * (1 - tax / 100) - ((c + r) * ke) / 100;
  const nopat = pbit * (1 - tax / 100);
  return agrees(s, { interest, pbit, nopat, charge: nopat - value, eva: value });
}

export const leverageUnit = unitOf(4, 'EVA when only the financial leverage is known', 'The profit behind the leverage, the capital charge, EVA and two ways to raise it', { build: buildLeverage, verify: verifyLeverage });
