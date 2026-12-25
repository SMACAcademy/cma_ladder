/** V20.d1: a whole question. Average cost of capital, free cash flow to the firm, terminal value, the way to one share, a check by a multiple, and the price against both. */
import { equityFromFirm, flowToFirm, lastingValue, presentWorth } from '@/engine/investment/firmValue';
import { plainFactors } from '@/engine/investment/dividendValue';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, cellNumber, cr, crore, dec, grab, inCrore, near, patient, side, sum, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Gaganchumbi Cranes Ltd', does: 'makes tower cranes', plan: 'It is building a second plant, which starts in year 2' },
  { firm: 'Amrapali Juices Ltd', does: 'makes fruit juices', plan: 'It is adding cold stores in three states' },
  { firm: 'Dhwani Speakers Ltd', does: 'makes loudspeakers', plan: 'It is moving to a larger works, which opens in year 2' },
  { firm: 'Vastra Looms Ltd', does: 'makes looms', plan: 'It is bringing out a new line of electronic looms' },
  { firm: 'Himalaya Springs Ltd', does: 'sells bottled water', plan: 'It is opening springs in two more hill districts' },
] as const;
const YEARS = [1, 2, 3];
const onEdge = (...xs: number[]) => xs.some((x) => Math.abs((x % 1) - 0.5) < 0.03);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const own = rng.pick([60, 70, 75, 80]);
  const [ke, kd] = [rng.int(12, 18), rng.pick([8, 9, 10, 12])];
  const k = tidy((own * ke + (100 - own) * kd * 0.75) / 100);
  if (k % 1 !== 0 || k < 10 || k > 14) return null;
  const g = rng.pick([4, 5]);
  const ebit0 = rng.step(120, 320, 20);
  const ebit = [ebit0, ebit0 + rng.step(20, 60, 20), ebit0 + rng.step(80, 140, 20)];
  const dep = [rng.step(30, 60, 5), 0, 0];
  dep[1] = at(dep, 0) + rng.step(5, 15, 5);
  dep[2] = at(dep, 1) + 5;
  const capex = [at(dep, 0) + rng.step(60, 120, 10), at(dep, 1) + rng.step(30, 60, 5), at(dep, 2) + rng.step(20, 45, 5)];
  const wc = [rng.int(8, 20), rng.int(8, 20), rng.int(6, 16)];
  const flows = YEARS.map((_, i) => flowToFirm({ ebit: at(ebit, i), tax: 25, depreciation: at(dep, i), capex: at(capex, i), workingCapital: at(wc, i) }));
  const f = plainFactors(k, 3).map((x) => roundTo(x, 3));
  const rawEnd = lastingValue(at(flows, 2) * (1 + g / 100), k, g);
  const end = near(rawEnd);
  const rawFirm = presentWorth(flows, end, f);
  const firm = near(rawFirm);
  const claims = { debt: rng.step(150, 700, 10), cash: rng.step(30, 160, 10) };
  const shares = rng.pick([4, 5, 6, 8, 10]);
  const equity = equityFromFirm(firm, claims);
  const share = near(equity / shares);
  const m = rng.pick([5, 5.5, 6, 6.5, 7, 7.5, 8, 9]);
  const ebitda = at(ebit, 0) + at(dep, 0);
  const second = equityFromFirm(tidy(m * ebitda), claims) / shares;
  const two = near(second);
  const quote = near((share * rng.pick([72, 80, 86, 93, 108, 116, 126])) / 100);
  if (flows.some((x) => x <= 5) || onEdge(rawEnd, rawFirm, equity / shares, second) || share < 60 || share > 700 || claims.debt > 0.5 * firm || claims.debt <= claims.cash) return null;
  if (two / share < 0.7 || two / share > 1.4 || two === share || [share, two].some((v) => Math.abs(v - quote) < Math.max(4, 0.03 * v))) return null;
  const [lo, hi] = [Math.min(share, two), Math.max(share, two)];
  const where = quote > hi ? 'above both estimates' : quote < lo ? 'below both estimates' : 'between the two estimates';
  const near3 = sum(flows.map((x, i) => x * at(f, i)));
  const lateShare = (end * at(f, 2)) / rawFirm;
  const grown = near((equityFromFirm(presentWorth(flows, lastingValue(at(flows, 2) * (1 + (g - 1) / 100), k, g - 1), f), claims)) / shares);
  const row = (label: string, xs: readonly number[]) => [label, ...xs.map((x) => cr(x))];
  return {
    prompt: {
      text: `${c.firm} ${c.does}. ${c.plan}. The table shows the forecast. After year 3, the free cash flow grows by ${g}% a year for ever.\n\nThe company wants to be financed with ${own}% equity and ${100 - own}% loans, at market values. The cost of equity is ${ke}%. Loans cost ${kd}% before tax. Tax is 25%. It owes ${crore(claims.debt)}, has spare cash of ${crore(claims.cash)} and ${shares} crore shares. The share trades at ${inr(quote)}.\n\n(a) Work out the average cost of capital.\n(b) Work out the free cash flow to the firm for the three years.\n(c) Find the terminal value and the value of the business.\n(d) What is a share worth?\n(e) Like firms are valued at ${m} times the EBITDA of the coming year, measured by the value of the whole firm. Which value of a share follows from this?\n(f) Compare both estimates with the price of ${inr(quote)}. What should a report say, and what should it check first?`,
      tables: [{ head: ['₹ crore', 'Year 1', 'Year 2', 'Year 3'], rows: [row('Profit before interest and tax', ebit), row('Depreciation', dep), row('New fixed assets', capex), row('Rise in working capital', wc)] }],
    },
    conventions: [
      `Present value factors at ${k}%: ${f.map((x) => dec(x, 3)).join(', ')} for years 1 to 3.`,
      'Show the terminal value and the value of the business to the nearest whole crore, and values of a share to the nearest rupee. Go on with the rounded figures.',
      'EBITDA is the profit before interest, tax, depreciation and amortisation.',
    ],
    checkpoints: [
      inCrore('flow', '(b) Free cash flow to the firm of year 3', at(flows, 2), 'Tax comes off the profit before interest. Depreciation is added, and both kinds of investment come off.'),
      inCrore('end', '(c) Terminal value at the end of year 3', end, 'The first flow after year 3 is that of year 4.', (o) => near(((o.flow ?? 0) * (100 + g)) / (k - g))),
      inCrore('firm', '(c) Value of the business today', firm, 'Which factor does a value at the end of year 3 take?', (o) => near(at(flows, 0) * at(f, 0) + at(flows, 1) * at(f, 1) + ((o.flow ?? 0) + (o.end ?? 0)) * at(f, 2))),
      amount('share', '(d) Value of a share by cash flow', share, 'Lenders are served first. What do shareholders own beside the business?', (o) => near(((o.firm ?? 0) - claims.debt + claims.cash) / shares)),
      amount('two', '(e) Value of a share by the multiple', two, 'The multiple gives the value of the whole firm. Take the same way from there as in (d).'),
    ],
    answer: [
      { text: `**(a) Average cost of capital**\nLoans after tax: ${kd}% × 0.75 = ${cr(kd * 0.75)}%. Average: ${dec(own / 100, 2)} × ${ke}% + ${dec(1 - own / 100, 2)} × ${cr(kd * 0.75)}% = **${k}%**.` },
      {
        text: '**(b) Free cash flow to the firm**',
        tables: [{
          caption: 'Free cash flow (₹ crore)',
          head: ['Line', 'Year 1', 'Year 2', 'Year 3'],
          rows: [
            row('Profit before interest and tax', ebit),
            row('Less: Tax at 25%', ebit.map((x) => x * 0.25)),
            row('Add: Depreciation', dep),
            row('Less: New fixed assets', capex),
            row('Less: Rise in working capital', wc),
            ['**Free cash flow to the firm**', ...flows.map((x) => `**${cr(x)}**`)],
          ],
        }],
      },
      { text: `Interest is not taken off. Lenders have a share in this flow, and their cost is in the ${k}%.` },
      { text: `**(c) Value of the business**\nTerminal value: ${cr(at(flows, 2))} × ${dec(1 + g / 100, 2)} ÷ (${dec(k / 100, 2)} − ${dec(g / 100, 2)}) = **${crore(end)}** at the end of year 3.\nPresent value of the three flows: ${flows.map((x, i) => `${cr(x)} × ${dec(at(f, i), 3)}`).join(' + ')} = ${crore(roundTo(near3, 2))}.\nPresent value of the terminal value: ${cr(end)} × ${dec(at(f, 2), 3)} = ${crore(roundTo(end * at(f, 2), 2))}.\nValue of the business: **${crore(firm)}**.` },
      { text: `**(d) One share**\n${cr(firm)} − ${cr(claims.debt)} + ${cr(claims.cash)} = ${crore(equity)} for the shareholders. Divided by ${shares} crore shares: **${inr(share)}**.` },
      { text: `**(e) Check by the multiple**\nEBITDA of the coming year: ${at(ebit, 0)} + ${at(dep, 0)} = ${crore(ebitda)}. Whole firm: ${m} × ${ebitda} = ${crore(m * ebitda)}. Less loans, plus cash: ${crore(m * ebitda - claims.debt + claims.cash)}. For each share: **${inr(two)}**.` },
      {
        text: [
          '**(f) Report**',
          `Cash flow gives ${inr(share)}, the multiple ${inr(two)}. The price of ${inr(quote)} lies **${where}**.`,
          quote > hi
            ? 'Whoever finds the price fair must expect more than this forecast: higher margins from the new works, faster growth, or a lower cost of capital.'
            : quote < lo
              ? 'The market seems to expect less than this forecast, or to see more risk. The report should ask what it may know, such as a delay of the new works.'
              : 'The two methods do not agree on which side the price lies. The report should not call the share dear or cheap on this ground.',
          `**What to check first:** the lasting growth of ${g}% and the cost of capital. ${dec(lateShare * 100, 0)}% of the value of the business comes from after year 3. With growth of ${g - 1}%, a share would be worth only about ${inr(grown)}. ${share > two ? 'The multiple looks at the coming year, before the new works bring their full profit. This can explain why it gives less.' : 'The multiple looks at EBITDA and leaves out the heavy spending on new works. This can explain why it gives more.'}`,
          'The report should show both estimates, their assumptions and a range. The decision is up to the reader.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Average cost of capital of ${k}%, with loans after tax`),
      step(1, `Tax on the profit before interest, and flows of ${cr(at(flows, 0))}, ${cr(at(flows, 1))} and ${cr(at(flows, 2))} (in ₹ crore)`),
      step(0.5, 'Reason why interest is not taken off'),
      step(1, `Terminal value of ${crore(end)} from the flow of year 4`),
      step(1, `Value of the business of ${crore(firm)}, each part with its own factor`),
      step(1, `Loans taken off and cash added: ${inr(share)} a share`),
      step(1, `Value by the multiple of ${inr(two)}, by the same way to the shareholders`),
      step(0.5, `Price found to lie ${where}, with what this may mean`),
      step(0.5, 'Lasting growth or cost of capital named as the first thing to check'),
    ],
    watch: [
      'Interest does not come off in the flow to the firm. Its cost is already in the average cost of capital.',
      'The terminal value rests on the flow of year 4, but takes the factor of year 3.',
      'The multiple gives the value of the whole firm. Loans come off and cash is added, just as in (d).',
      'Do not average the two estimates without asking why they differ.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [own, ke, kd, g] = [grab(s, /with (\d+)% equity/), grab(s, /cost of equity is (\d+)%/), grab(s, /Loans cost (\d+)%/), grab(s, /flow grows by (\d+)%/)];
  const k = (own * ke + (100 - own) * kd * 0.75) / 100;
  const [debt, cash, shares, m, quote] = [grab(s, /owes ₹ ([\d,]+) crore/), grab(s, /spare cash of ₹ ([\d,]+) crore/), grab(s, /and (\d+) crore shares/), Number(/valued at ([\d.]+) times/.exec(s.prompt.text)?.[1]), grab(s, /trades at ₹ ([\d,]+)/)];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => cellNumber(x)));
  const [e, d, x, w] = rows as [number[], number[], number[], number[]];
  const flow = [0, 1, 2].map((i) => at(e, i) * 0.75 + at(d, i) - at(x, i) - at(w, i));
  const f = [...(s.conventions[0] ?? '').matchAll(/0\.\d{3}/g)].map((v) => Number(v[0]));
  const end = near((at(flow, 2) * (100 + g)) / (k - g));
  const firm = near(sum(flow.map((v, i) => v * at(f, i))) + end * at(f, 2));
  const share = near((firm - debt + cash) / shares);
  const two = near((m * (at(e, 0) + at(d, 0)) - debt + cash) / shares);
  const report = s.answer[6]?.text ?? '';
  const both = side(quote, share) === side(quote, two);
  return report.includes(both ? `lies **${side(quote, share)} both` : 'lies **between') && s.guide.length === 9
    && agrees(s, { flow: at(flow, 2), end, firm, share, two });
}

export const cashUnit = wholeQuestion(unitsFor('V20')(1, 'From cash flow to one share', 'Average cost of capital, free cash flow, terminal value, value of a share, a check by a multiple, and a report on the price', { build: patient(build, 20_000), verify }));
