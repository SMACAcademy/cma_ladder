/** V07.d3: a fixed rate against the same coefficient in every year. What each says about risk, and which one fits the case. */
import type { Rng } from '@/generators/rng';
import { hiddenRate } from '@/engine/investment/riskMethods';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab, percentCheck, statement } from '../P08/C22.kit';
import { amount, patient } from '../P16/K16.kit';
import { LAKH, at, d2, d3, dot, f3, readNum, safeWhole, signed, tidy, upTo } from './V07.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

/** `early`: the doubt is settled in year 1. Otherwise it grows with every year. */
const CASTS = [
  { firm: 'Sarayu Steamers', plan: 'a river taxi', early: true, fact: 'The only open question is whether the river police will grant all six landing places. This is decided in the first months. After that a fixed yearly fee from the city makes the flows steady' },
  { firm: 'Lahar Ice Creams', plan: 'a line of frozen yoghurt', early: true, fact: 'The only open question is whether the new taste is liked. The first summer will show it. After that, sales of such goods hardly change from year to year' },
  { firm: 'Patanga Kites', plan: 'a works for paper lanterns', early: true, fact: 'The only open question is whether one large museum shop will list the lanterns. It decides in the first months, for all four years at once' },
  { firm: 'Bodhi Lamps', plan: 'a plant for solar street lamps', early: true, fact: 'The only open question is whether the lamps pass a test by the roads office. This is known in the first year. After that, orders for all four years are fixed' },
  { firm: 'Phenila Soaps', plan: 'a plant for sandalwood oil', early: false, fact: 'The price of sandalwood wanders. Next year it will be near the price of today, but nobody can say where it will be in four years. The doubt grows with each year' },
  { firm: 'Meghna Fisheries', plan: 'a fleet of small trawlers', early: false, fact: 'The stock of fish changes a little each year, up or down, and each change adds to those before. The doubt grows with each year' },
  { firm: 'Nakshi Phones', plan: 'a works for phone cases', early: false, fact: 'Each year some buyers move on to other models, and nobody knows how many. What is lost in one year does not come back in the next. The doubt grows with each year' },
  { firm: 'Trikuta Travels', plan: 'a booking site for treks', early: false, fact: 'New rivals come up every year, and the gains or losses against them add up. The doubt grows with each year' },
] as const;
const YEARS = upTo(4);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rf = rng.int(5, 8);
  const k = rf + rng.int(6, 9);
  const flat = rng.pick([0.8, 0.82, 0.84, 0.85, 0.86, 0.88]);
  const flows = YEARS.map(() => rng.int(8, 26) * LAKH);
  const [free, risky] = [YEARS.map((n) => f3(rf, n)), YEARS.map((n) => f3(k, n))];
  const pvRate = dot(flows, risky);
  const pvBoard = tidy(flat * dot(flows, free));
  const outlay = Math.round((pvRate + rng.pick([-0.06, -0.03, 0.03, 0.06, 0.09]) * pvRate) / LAKH) * LAKH;
  const root = Math.round(10000 * flat ** 0.25) / 10000;
  const [h1, h4] = [hiddenRate(rf, flat, 1), ((1 + rf / 100) / root - 1) * 100];
  const match = risky.map((x, i) => x / at(free, i));
  const fit = c.early ? pvBoard : pvRate;
  const npv = { rate: tidy(pvRate - outlay), board: tidy(pvBoard - outlay), fit: tidy(fit - outlay) };
  if (![h1, h4].every((x) => safeWhole(x, 0.08)) || !match.every((x) => safeWhole(100 * x)) || match.some((x) => Math.abs(x - flat) < 0.008)) return null;
  if (Math.round(h4) >= k || Math.round(h1) <= k || Math.min(Math.abs(npv.rate), Math.abs(npv.board), Math.abs(pvRate - pvBoard)) < 40000 || !clean(pvRate, pvBoard)) return null;
  const yes = npv.fit > 0;
  if (yes !== rng.pick([true, false])) return null;
  const same = npv.rate > 0 === npv.board > 0;
  const say = (x: number) => (x > 0 ? 'accepts' : 'rejects');
  return {
    prompt: {
      text: `${c.firm} plans ${c.plan} for ${inr(outlay)}. The table shows the expected flows. The finance head discounts them at ${k}% a year. The board prefers certainty equivalents, with a coefficient of ${d2(flat)} **in every year** and the risk-free rate of ${rf}%.\n\nAbout the risk: ${c.fact.charAt(0).toLowerCase()}${c.fact.slice(1)}.\n\n(a) Find the NPV by both methods.\n(b) Which coefficients would match the rate of ${k}% in each year?\n(c) Which yearly risk-adjusted rate is hidden in the coefficient of the board for the flow of year 1, and which for the flow of year 4?\n(d) Which of the two pictures of risk fits this plan? Advise the board.`,
      tables: [{ caption: 'Expected flows and factors', head: ['Year', 'Expected flow (₹)', `Factor at ${rf}%`, `Factor at ${k}%`], rows: YEARS.map((n, i) => [String(n), num(at(flows, i)), d3(at(free, i)), d3(at(risky, i))]) }],
    },
    conventions: ['Each flow comes at the end of its year. The outlay is paid now and is certain.', `The fourth root of ${d2(flat)} is ${toDecimals(root, 4)}. Give the coefficients to two decimal places and the rates in (c) to the nearest whole per cent.`],
    checkpoints: [
      amount('rate', `Present value of the expected flows at ${k}%`, pvRate, 'Full flow × factor at the high rate, year by year.'),
      amount('board', 'Present value of the sure flows of the board', pvBoard, 'Cut each flow by the coefficient, then use the risk-free factors. The coefficient is the same in all years, so it can be taken out of the sum.'),
      percentCheck('one', 'Yearly rate hidden in the coefficient of year 1', Math.round(h1), '(1 + risk-free rate) ÷ coefficient − 1.'),
      percentCheck('four', 'Yearly rate hidden in the coefficient of year 4', Math.round(h4), 'Use the fourth root of the coefficient, since the flow waits for four years.'),
      amount('gap', 'Difference between the two present values', Math.abs(tidy(pvRate - pvBoard)), 'Subtract the smaller from the larger one.', (own) => Math.abs((own.rate ?? 0) - (own.board ?? 0))),
      amount('fit', 'NPV by the method that fits the risk of this plan (size, without a sign)', Math.abs(npv.fit), 'Decide first when the doubt ends or grows. Then subtract the outlay.', (own) => Math.abs((c.early ? own.board ?? 0 : own.rate ?? 0) - outlay)),
    ],
    answer: [
      {
        text: '**(a) NPV by both methods**',
        tables: [statement('Worth today (₹)', [`At ${k}%`, `Sure flows at ${rf}%`], [...YEARS.map((n, i) => [`Year ${n}`, tidy(at(flows, i) * at(risky, i)), tidy(at(flows, i) * flat * at(free, i))] as const), ['**Present value**', pvRate, pvBoard], ['Less: Outlay', outlay, outlay], ['**NPV**', npv.rate, npv.board]])],
      },
      { text: `The finance head ${say(npv.rate)} the plan, the board ${say(npv.board)} it${same ? ' too' : ''}. The two figures are ${inr(Math.abs(tidy(pvRate - pvBoard)))} apart.` },
      {
        text: `**(b) Matching coefficients**\nFactor at ${k}% ÷ factor at ${rf}%.`,
        tables: [{ caption: 'What the rate says, and what the board says', head: ['Year', `Matching ${k}%`, 'Board'], rows: YEARS.map((n, i) => [String(n), d2(at(match, i)), d2(flat)]) }],
      },
      { text: `**(c) Rates hidden in ${d2(flat)}**\nYear 1: ${toDecimals(1 + rf / 100, 2)} ÷ ${d2(flat)} − 1 = ${toDecimals(h1, 1)}%, about **${Math.round(h1)}%**.\nYear 4: ${toDecimals(1 + rf / 100, 2)} ÷ ${toDecimals(root, 4)} − 1 = ${toDecimals(h4, 1)}%, about **${Math.round(h4)}%** a year.\nThe same cut is spread over one year in the first case and over four in the second. So the board is stricter than ${k}% in year 1 and milder in year 4.` },
      {
        text: [
          '**(d) Which picture fits?**',
          c.early
            ? `**The coefficients of the board fit.** The doubt is settled in year 1, and nothing is added later. So the flow of year 4 is as doubtful as that of year 1, and the same cut is right for all. A rate of ${k}% would go on charging each later year for new risk that does not arise.`
            : `**The rate of the finance head fits.** The doubt grows with each year, so the later flows need a larger cut. The matching coefficients fall from ${d2(at(match, 0))} to ${d2(at(match, 3))} and show this. The same ${d2(flat)} in every year would trust year 4 as much as year 1.`,
          `By this method the NPV is ${signed(npv.fit)}. **${yes ? 'Accept' : 'Reject'} the plan.**${same ? ' The other method gives the same verdict, which makes the advice firmer.' : ' The other method gives the opposite verdict, so the reason for the choice of method must stand in the paper to the board.'}`,
          c.early ? 'Better still, the firm should ask whether it can wait for the answer in year 1 before it spends the whole outlay. A decision tree can show this.' : `Whether ${k}% is the right height is another question. It should come from firms or plans with a like risk.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Present value at ${k}%: ${inr(pvRate)}`),
      step(1, `Present value of the sure flows: ${inr(pvBoard)}`),
      step(1, `Matching coefficients that fall from ${d2(at(match, 0))} to ${d2(at(match, 3))}`),
      step(0.5, `Rate hidden in year 1: about ${Math.round(h1)}%`),
      step(1, `Rate hidden in year 4: about ${Math.round(h4)}% a year, by the fourth root`),
      step(1, c.early ? 'The doubt ends in year 1, so the same cut in all years fits' : 'The doubt grows with time, so a fixed rate with falling coefficients fits'),
      step(1, `${yes ? 'Accept' : 'Reject'} the plan, with the NPV of the method that fits`),
      step(0.5, 'A further step or limit, such as waiting for the answer or where the rate comes from'),
    ],
    watch: [
      'The same coefficient in every year is not a steady yearly premium.',
      'For year 4 the root is needed. Without it, you get the rate for four years together.',
      'Do not choose the method by the result you like. Choose it by what the case says about the risk.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(readNum));
  const [flat, rf, outlay] = [grab(s, /coefficient of (0\.\d+)/), grab(s, /risk-free rate of (\d+)%/), readNum(/₹ [\d,]+\d/.exec(s.prompt.text)?.[0] ?? '')];
  const root = Number(/ is (0\.\d{4})\./.exec(s.conventions[1] ?? '')?.[1]);
  const [rate, board] = [rows.reduce((t, r) => t + at(r, 1) * at(r, 3), 0), flat * rows.reduce((t, r) => t + at(r, 1) * at(r, 2), 0)];
  const early = s.prompt.text.includes('only open question');
  const fit = (early ? board : rate) - outlay;
  const last = s.answer[s.answer.length - 1]?.text ?? '';
  return early !== s.prompt.text.includes('grows with each year') && last.includes(fit > 0 ? '**Accept the plan.**' : '**Reject the plan.**') && last.includes(early ? 'of the board fit' : 'of the finance head fits') && agrees(s, { rate: tidy(rate), board: tidy(board), one: Math.round((100 + rf) / flat - 100), four: Math.round((100 + rf) / root - 100), gap: tidy(Math.abs(rate - board)), fit: tidy(Math.abs(fit)) });
}

export const linkUnit = unitsFor('V07')(3, 'A fixed rate or a fixed cut?', 'NPV by both methods, matching coefficients, rates hidden in a coefficient, and the picture of risk that fits', { build: patient(build, 2000), verify });
