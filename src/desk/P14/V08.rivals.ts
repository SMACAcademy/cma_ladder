/** V08.d3: one plan with linked years against one with independent years. Mean, spread, risk for each rupee, a loss that cannot be borne, and the choice. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { LAKH, d2, d3, dot, f3, readNum, tidy, upTo } from './V07.shared';
import { FROM_MIDDLE, areas, casesBelow, f2, f4, mid, printedArea, share, zOf } from './V08.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Vagdevi Pens', a: 'pens for one large chain of shops', b: 'pens for hundreds of small shops', link: 'If the chain is pleased, all years are good; if not, all are poor' },
  { firm: 'Jaldhwani Pumps', a: 'pumps for one large farm company', b: 'pumps for many small farms', link: 'The need of the farm company is unknown, but it will be the same in all years' },
  { firm: 'Sukhad Mattresses', a: 'mattresses for one hotel chain', b: 'mattresses for many small hostels', link: 'If the chain grows as it hopes, all years are good; if not, all are poor' },
  { firm: 'Kshitij Drones', a: 'drones for one ministry', b: 'drones for many wedding photographers', link: 'One ruling of the ministry will decide over all years' },
  { firm: 'Ruchi Snacks', a: 'snacks for one airline', b: 'snacks for many village fairs', link: 'The fate of the airline decides over all years at once' },
  { firm: 'Dhara Bottles', a: 'bottles for one maker of juice', b: 'bottles for many small dairies', link: 'If the new juice is liked, all years are good; if not, all are poor' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rf = rng.int(5, 8);
  const fs = upTo(3).map((n) => f3(rf, n));
  const plan = () => ({ cost: rng.int(20, 45) * LAKH, flow: rng.int(12, 28) * LAKH, sd: rng.int(6, 24) * 0.5 * LAKH });
  const [A, B] = [plan(), plan()];
  const sum = tidy(fs.reduce((x, y) => x + y, 0));
  const root = Math.hypot(...fs);
  const [ma, mb] = [tidy(A.flow * sum - A.cost), tidy(B.flow * sum - B.cost)];
  const [sa, rawB] = [tidy(A.sd * sum), B.sd * root];
  const sb = near(rawB);
  const bear = rng.int(4, 16) * LAKH;
  const [za, zb] = [zOf(-bear, ma, sa), zOf(-bear, mb, rawB)];
  if (!za || !zb || ma < 2 * LAKH || mb < 2 * LAKH || Math.min(za, zb) < -3 || Math.max(za, zb) > -0.5 || ma <= mb + LAKH || A.sd >= 0.6 * A.flow || B.sd >= 0.6 * B.flow || za === zb) return null;
  const [pa, pb] = [casesBelow(za), casesBelow(zb)];
  const limit = 5;
  // The linked plan promises more. Whether its chance of a ruinous loss is within the limit decides.
  const okA = pa <= 100 * limit;
  if (okA !== rng.pick([true, false]) || pb > 100 * limit || Math.abs(pa - 500) < 40) return null;
  const freeA = near(A.sd * root);
  const zFree = zOf(-bear, ma, A.sd * root);
  if (!zFree || zFree < -3.4) return null;
  const even = near((sa * mb) / rawB);
  if (!clean(ma, mb, sa, sb, even) || Math.abs(even - ma) < 20000 || even < ma) return null;
  return {
    prompt: {
      text: `${c.firm} has room for one of two plans. Each runs for three years. Within a plan, the expected flow and the standard deviation are the same in every year.\n- **Plan A:** ${c.a}. ${c.link}. So the years move together fully.\n- **Plan B:** ${c.b}. Here chance rules, and one year tells nothing about the next.\n\nThe risk-free rate is ${rf}%. The factors are ${fs.map(d3).join(', ')} for years 1 to 3. The firm has reserves of ${inr(bear)}. An NPV below **minus ${inr(bear)}** would end it. The owner accepts a chance of ${limit}% for this, but no more. Among the plans that keep to this rule, the owner wants the one with the higher expected NPV.\n\n(a) Find the expected NPV and its standard deviation for both plans.\n(b) Compare the risk for each rupee of expected NPV. Which expected NPV would Plan A need to be level with Plan B?\n(c) How likely is it that each plan ends the firm?\n(d) What would the spread of Plan A be if its years were independent? What does the link cost?\n(e) Advise the owner.`,
      tables: [
        { caption: 'The two plans (₹)', head: ['Plan', 'Outlay now', 'Expected flow of a year', 'Standard deviation of a year'], rows: [['A', num(A.cost), num(A.flow), num(A.sd)], ['B', num(B.cost), num(B.flow), num(B.sd)]] },
        areas([za, zb, zFree]),
      ],
    },
    conventions: ['Each flow comes at the end of its year. The outlay is certain.', FROM_MIDDLE],
    checkpoints: [
      amount('ma', 'Plan A: expected NPV', ma, 'Yearly flow × sum of the factors − outlay.'),
      amount('sa', 'Plan A: standard deviation of the NPV', sa, 'The years move together fully. How are their spreads joined?'),
      amount('mb', 'Plan B: expected NPV', mb, 'The same way as for Plan A.'),
      amount('sb', 'Plan B: standard deviation of the NPV', sb, 'Independent years: root of the sum of squares.', undefined, 0.002),
      amount('lead', 'Lead of Plan A in expected NPV', tidy(ma - mb), 'Subtract.', (own) => (own.ma ?? 0) - (own.mb ?? 0)),
      amount('even', 'Expected NPV that Plan A needs for the same coefficient of variation as Plan B', even, 'Its standard deviation ÷ the coefficient of variation of Plan B.', (own) => near(((own.sa ?? 0) * (own.mb ?? 0)) / (own.sb ?? 1)), 0.005),
    ],
    answer: [
      {
        text: `**(a) Mean and spread**\nSum of the factors: ${d3(sum)}. Root of the sum of the squared factors: √(${fs.map((x) => `${d3(x)}²`).join(' + ')}) = ${toDecimals(root, 4)}.`,
        tables: [statement('Both plans (₹)', ['Plan A', 'Plan B'], [[`Flow × ${d3(sum)}`, tidy(ma + A.cost), tidy(mb + B.cost)], ['Less: Outlay', A.cost, B.cost], ['**Expected NPV**', ma, mb], ['Standard deviation of a year', A.sd, B.sd], ['Joined over the years', `× ${d3(sum)}`, `× ${toDecimals(root, 4)}`], ['**Standard deviation**', sa, sb]])],
      },
      { text: `Plan A leads by **${inr(tidy(ma - mb))}** in expected NPV.\n**(b) Risk for each rupee**\nA: ${num(sa)} ÷ ${num(ma)} = ${d2(sa / ma)}. B: ${num(sb)} ÷ ${num(mb)} = ${d2(rawB / mb)}. Plan A carries more risk for each rupee. To be level it would need ${num(sa)} × ${num(mb)} ÷ ${num(sb)} = **${inr(even)}**.` },
      { text: `**(c) Chance of the end**\nA: z = (−${num(bear)} − ${num(ma)}) ÷ ${num(sa)} = ${f2(za)}. 0.5 − ${f4(mid(za))} = **${share(pa)}**.\nB: z = (−${num(bear)} − ${num(mb)}) ÷ ${num(sb)} = ${f2(zb)}. 0.5 − ${f4(mid(zb))} = **${share(pb)}**.` },
      { text: `**(d) What the link costs**\nWith independent years, the spread of Plan A would be ${num(A.sd)} × ${toDecimals(root, 4)} = ${inr(freeA)} instead of ${inr(sa)}. The chance of the end would be ${share(casesBelow(zFree))} and not ${share(pa)}. The expected NPV would be the same. The link brings no gain, only risk.` },
      {
        text: [
          '**(e) Advice**',
          okA
            ? `**Choose Plan A.** Its chance of ending the firm is ${share(pa)}, within the limit of ${limit}%. It adds ${inr(tidy(ma - mb))} more than Plan B on average.`
            : `**Choose Plan B.** Plan A promises ${inr(tidy(ma - mb))} more, but its chance of ending the firm is ${share(pa)}, above the limit of ${limit}%. For Plan B it is ${share(pb)}.`,
          okA ? `The higher coefficient of variation alone is no reason against it. The rule of the owner looks at the loss that hurts, and at the gain.` : 'No average gain makes up for the end of the firm.',
          `One way to do better: ask the buyer of Plan A for a firm order or a payment if the contract ends early. This would cut the link between the years.`,
          'The chances rest on the normal curve. A single large buyer is close to a yes-or-no question, so the true chance of a bad end may be higher than the curve says.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Expected NPVs of ${inr(ma)} and ${inr(mb)}`),
      step(1, `Plan A: linked years, plain sum, ${inr(sa)}`),
      step(1, `Plan B: independent years, root of squares, ${inr(sb)}`),
      step(0.5, `Coefficients of variation ${d2(sa / ma)} and ${d2(rawB / mb)}`),
      step(1, `Chances of the end: ${share(pa)} and ${share(pb)}`),
      step(1, 'The link raises the spread and leaves the expected NPV as it is'),
      step(1, `${okA ? 'Plan A' : 'Plan B'} by the rule of the owner`),
      step(0.5, 'A step that would cut the link, or a doubt about the curve'),
    ],
    watch: [
      'The level is not nil here. It lies below nil by the reserves of the firm.',
      'Do not join the years of both plans in the same way.',
      'A lower coefficient of variation does not by itself make a plan the better one.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(readNum));
  const fs = (/factors are ([\d., ]+) for/.exec(s.prompt.text)?.[1] ?? '').split(', ').map(Number);
  const [[, ca = NaN, fa = NaN, da = NaN] = [], [, cb = NaN, fb = NaN, db = NaN] = []] = rows;
  const [ma, mb] = [dot([fa, fa, fa], fs) - ca, dot([fb, fb, fb], fs) - cb];
  const [sa, sb] = [dot([da, da, da], fs), Math.sqrt(fs.reduce((t, f) => t + (db * f) ** 2, 0))];
  const bear = grab(s, /reserves of ₹ ([\d,]+)/);
  const tail = (m: number, d: number) => 0.5 - printedArea(s, 1, (m + bear) / d);
  const best = tail(ma, sa) <= grab(s, /chance of (\d+)%/) / 100 ? 'A' : 'B';
  return tail(mb, sb) <= 0.05 && ma > mb && (s.answer[s.answer.length - 1]?.text ?? '').includes(`**Choose Plan ${best}.**`) && agrees(s, { ma: tidy(ma), mb: tidy(mb), sa: tidy(sa), sb: near(sb), lead: tidy(ma - mb), even: near((sa * mb) / sb) });
}

export const rivalsUnit = unitsFor('V08')(3, 'One large buyer or many small ones', 'Linked against independent years: mean, spread, risk for each rupee, a loss that cannot be borne, and the choice', { build: patient(build, 6000), verify });
