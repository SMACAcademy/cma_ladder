/** V05.d1: five whole projects under two budgets. Net present values, the 0-1 programme, feasible sets, and an offer of more money. */
import type { Rng } from '@/generators/rng';
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { allSets, feasibleSets, keepsConditions, type Conditions, type Proposal } from '@/engine/investment/rationing';
import { letter, names } from '@/generators/V/V05.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { at, factorText, grab, signed, sum } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Vrindavan Resorts Ltd', things: ['Spa by the lake', 'Boat club by the lake', 'New restaurant hall', 'Solar roof', 'Kitchen for banquets'], site: 'Projects A and B need the same strip of the shore', need: 'Project E would supply the hall of project C and is of no use without it' },
  { firm: 'Parvat Foods Ltd', things: ['Jam line', 'Pickle line', 'Cold store', 'Waste heat boiler', 'Blast freezer'], site: 'Projects A and B need the only free hall', need: 'Project E stands inside the cold store of project C' },
  { firm: 'Jyoti Diagnostics Ltd', things: ['Scan centre in the old wing', 'Eye clinic in the old wing', 'Central laboratory', 'Fleet of vans', 'Night service of the laboratory'], site: 'Projects A and B need the same wing', need: 'Project E uses the laboratory of project C' },
  { firm: 'Meru Textiles Ltd', things: ['Knitting unit', 'Towel unit', 'Dye house', 'Rooftop solar plant', 'Printing line'], site: 'Projects A and B compete for the same plot', need: 'Project E prints cloth that only the dye house of project C can prepare' },
  { firm: 'Samudra Seafoods Ltd', things: ['Prawn farm at the north pond', 'Crab farm at the north pond', 'Ice plant', 'Fuel pump for boats', 'Fish market next to the ice plant'], site: 'Projects A and B need the same pond', need: 'Project E can run only with the ice of project C' },
] as const;
const RULES: Conditions = { clash: [[0, 1]], needs: [[4, 2]] };
const FIVE = [0, 1, 2, 3, 4] as const;
const get = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const spent = (ps: readonly Proposal[], picks: readonly number[], t: number) => sum(picks.map((i) => at(get(ps, i).outlays, t)));
const inLakh = (x: number) => String(x / LAKH);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([10, 12, 14, 15]);
  const years = rng.pick([5, 6, 7]);
  const f = at(pvFactors(k, 1, 3), 0);
  const annuity = annuityFactor(k, years, 3);
  const later = near((annuity - f) * 1000) / 1000;
  const first = FIVE.map(() => rng.step(20, 60, 10) * LAKH);
  const second = FIVE.map((i) => (i === 3 ? 0 : rng.step(10, 40, 10)) * LAKH);
  const inflow = FIVE.map((i) => Math.round(((at(first, i) + f * at(second, i)) * rng.step(1.12, 1.5, 0.02)) / later / 50_000) * 50_000);
  const npv = FIVE.map((i) => near(at(inflow, i) * later - at(first, i) - at(second, i) * f));
  const ps = FIVE.map((i) => ({ outlays: [at(first, i), at(second, i)], npv: at(npv, i) }));
  const budgets = [near((sum(first) * rng.pick([0.5, 0.55, 0.6])) / (10 * LAKH)) * 10 * LAKH, near((sum(second) * rng.pick([0.45, 0.5, 0.55])) / (10 * LAKH)) * 10 * LAKH];
  const sets = feasibleSets(ps, budgets, RULES);
  const [best, next] = [get(sets, 0), get(sets, 1)];
  const more = 10 * LAKH;
  const wide = get(feasibleSets(ps, [at(budgets, 0), at(budgets, 1) + more], RULES), 0);
  const gain = wide.npv - best.npv;
  if (npv.some((x) => x < 2 * LAKH) || best.picks.length < 3 || best.npv - next.npv < 30_000 || gain < 60_000) return null;
  const take = rng.bool();
  const fee = Math.round((gain * rng.pick(take ? [0.4, 0.5, 0.6] : [1.3, 1.5, 1.7])) / 10_000) * 10_000;
  const one = at(best.picks, 0);
  if (Math.abs(fee - gain) < 10_000 || !clean(best.npv, next.npv, gain, at(npv, one))) return null;
  // The sets a careful reader would write down: the best ones that keep the conditions and the first budget.
  const listed = allSets(5)
    .filter((p) => keepsConditions(p, RULES) && spent(ps, p, 0) <= at(budgets, 0))
    .map((picks) => ({ picks, npv: sum(picks.map((i) => at(npv, i))) }))
    .sort((a, b) => b.npv - a.npv);
  const upto = listed.findIndex((s) => names(s.picks) === names(next.picks));
  if (upto > 8) return null;
  const refused = listed.findIndex((s) => names(s.picks) === names(best.picks));
  const line = (xs: readonly number[]) => xs.flatMap((x, i) => (x === 0 ? [] : [`${inLakh(x)}x${letter(i)}`])).join(' + ');
  return {
    prompt: {
      text: `${c.firm} has five projects on its list. Each is carried out as a whole or not at all. The table shows the outlays and the yearly inflow, which comes at the end of each of the years 2 to ${years}. The firm can invest ${inr(at(budgets, 0))} now and ${inr(at(budgets, 1))} in a year. Money that is not used now cannot be kept for next year, and no project can wait. The cost of capital is ${k}%.\n\n${c.site}. ${c.need}.\n\n(a) Find the net present value of each project.\n(b) Set up the 0-1 programme for the choice of projects.\n(c) Solve it by comparing the sets that are possible.\n(d) A partner offers ${inr(more)} more for the budget in a year, for a single fee of ${inr(fee)}. The fee would be paid now, out of money that is not part of the budgets. Should the firm accept?\n(e) Advise the board in a few lines. Name one point that the programme does not see.`,
      tables: [{ caption: 'Projects (₹)', head: ['Project', 'What it is', 'Outlay now', 'Outlay in a year', 'Yearly inflow'], rows: FIVE.map((i) => [letter(i), get(c.things, i), num(at(first, i)), at(second, i) === 0 ? 'none' : num(at(second, i)), num(at(inflow, i))]) }],
    },
    conventions: [`Factor for 1 year: ${factorText(f)}. Annuity factor for ${years} years: ${factorText(annuity)}. Work to the nearest rupee.`, 'Ignore tax. The inflows of a project do not depend on which other projects are carried out.'],
    checkpoints: [
      amount('one', `Net present value of project ${letter(one)}`, at(npv, one), 'The inflows begin in year 2, so take the annuity factor less the factor of year 1. Discount the second outlay.'),
      amount('best', 'Total net present value of the best set', best.npv, 'Test each set by both budgets and by the two conditions.', (own) => best.npv - at(npv, one) + (own.one ?? 0)),
      amount('next', 'Total net present value of the second-best set', next.npv, 'It must keep both budgets and both conditions too.'),
      amount('gain', 'Rise of the highest total with the partner’s money', gain, 'Look for the best set again, with the larger budget in a year.', (own) => wide.npv - (own.best ?? 0)),
      amount('net', 'Difference between this rise and the fee', Math.abs(gain - fee), 'Subtract the smaller from the larger one.', (own) => Math.abs((own.gain ?? 0) - fee)),
    ],
    answer: [
      {
        text: `**(a) Net present values**\nFactor for the inflows of years 2 to ${years}: ${factorText(annuity)} − ${factorText(f)} = ${factorText(later)}.`,
        tables: [{ caption: 'Net present value (₹)', head: ['Project', 'Inflows', 'Outlay now', 'Outlay in a year', 'NPV'], rows: FIVE.map((i) => [letter(i), num(near(at(inflow, i) * later)), num(at(first, i)), at(second, i) === 0 ? 'none' : num(near(at(second, i) * f)), `**${num(at(npv, i))}**`]) }],
      },
      {
        text: [
          '**(b) The 0-1 programme**',
          'xA to xE are 1 if a project is carried out, and 0 if not. Outlays are in ₹ lakh.',
          `- Highest value of ${FIVE.map((i) => `${num(at(npv, i))}x${letter(i)}`).join(' + ')}`,
          `- Budget now: ${line(first)} ≤ ${inLakh(at(budgets, 0))}`,
          `- Budget in a year: ${line(second)} ≤ ${inLakh(at(budgets, 1))}`,
          '- At most one of A and B: xA + xB ≤ 1',
          '- E only with C: xE ≤ xC',
          '- Each x is 0 or 1',
        ].join('\n'),
      },
      {
        text: `**(c) Sets that are possible**\nOf the 32 sets, 18 keep the last two conditions. The table shows those with the highest totals that also keep the first budget.`,
        tables: [{ caption: 'Sets, highest total first (₹)', head: ['Set', 'Now', 'In a year', 'Total NPV', 'Possible?'], rows: listed.slice(0, upto + 1).map((s) => [names(s.picks), num(spent(ps, s.picks, 0)), num(spent(ps, s.picks, 1)), num(s.npv), spent(ps, s.picks, 1) <= at(budgets, 1) ? 'Yes' : 'No, second budget']) }],
      },
      { text: `**Best set: ${names(best.picks)}**, with a total of **${inr(best.npv)}**. The second-best set is ${names(next.picks)}, with ${inr(next.npv)}.${refused > 0 ? ' Any set above it in the table needs too much money in a year.' : ''}` },
      { text: `**(d) The partner’s offer**\nWith ${inr(at(budgets, 1) + more)} in a year, the best set is ${names(wide.picks)}, with ${inr(wide.npv)}. The rise is ${num(wide.npv)} − ${num(best.npv)} = **${inr(gain)}**.\n${take ? `**Accept.** The fee is ${inr(fee)}, so ${inr(gain - fee)} is left.` : `**Do not accept.** The fee of ${inr(fee)} is ${inr(fee - gain)} more than the money would bring. The firm can offer less: any fee below ${inr(gain)} would pay.`}` },
      {
        text: [
          '**(e) Advice**',
          take
            ? `Take the partner’s money and carry out ${names(wide.picks)}. This adds ${signed(wide.npv - fee)} after the fee.`
            : `Carry out ${names(best.picks)}, and go back to the partner with a lower fee. This set adds ${inr(best.npv)}.`,
          `The programme does not see how sure the inflows are. The best set is only ${inr(best.npv - next.npv)} ahead of the second one, so a small error in one estimate could change the order. The board should also ask whether the limits are its own choice, as projects with a net present value above nil are left out.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Factor of ${factorText(later)} for inflows that begin in year 2`),
      step(1, `Net present values of all five projects, ${letter(one)} with ${inr(at(npv, one))}`),
      step(1, 'Aim of the programme and a line for each budget'),
      step(1, 'Lines for the two conditions, and variables that are 0 or 1'),
      step(1, 'Sets listed and tested by both budgets'),
      step(1, `Best set ${names(best.picks)} with ${inr(best.npv)}`),
      step(1, `Rise of ${inr(gain)} with the partner’s money, compared with the fee of ${inr(fee)}`),
      step(0.5, 'Advice that follows from the figures, and a point outside the programme'),
    ],
    watch: [
      'The annuity factor for all years also holds year 1. Take it out, as the inflows begin in year 2.',
      'A set that keeps the first budget may still break the second one.',
      'With whole projects, do not value the extra money with an index. Find the best set again.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (x: string | undefined) => (x === 'none' ? 0 : Number((x ?? '').replace(/,/g, '')));
  const conv = s.conventions.join(' ');
  const [f, a] = [Number(/1 year: (0\.\d+)/.exec(conv)?.[1]), Number(/years: (\d\.\d+)\./.exec(conv)?.[1])];
  const npv = rows.map((r) => near(n(r[4]) * a - (n(r[4]) + n(r[3])) * f - n(r[2])));
  const [b0, b1, more, fee] = [grab(s, /invest ₹ ([\d,]+) now/), grab(s, /now and ₹ ([\d,]+) in a year/), grab(s, /offers ₹ ([\d,]+) more/), grab(s, /single fee of ₹ ([\d,]+)\./)];
  // Three choices for A and B, three for C and E, two for D.
  const totals = (cap: number) => {
    const out: { v: number; set: number[] }[] = [];
    for (const ab of [[], [0], [1]]) for (const ce of [[], [2], [2, 4]]) for (const d of [[], [3]]) {
      const set = [...ab, ...ce, ...d].sort((x, y) => x - y);
      const need = (col: number) => sum(set.map((i) => n(rows[i]?.[col])));
      if (need(2) <= b0 && need(3) <= cap) out.push({ v: sum(set.map((i) => at(npv, i))), set });
    }
    return out.sort((x, y) => y.v - x.v);
  };
  const [now, wide] = [totals(b1), totals(b1 + more)];
  const [best, next] = [get(now, 0), get(now, 1)];
  const gain = get(wide, 0).v - best.v;
  return (
    (s.answer[3]?.text ?? '').includes(`**Best set: ${names(best.set)}**`) &&
    (s.answer[4]?.text ?? '').includes(gain > fee ? '**Accept.**' : '**Do not accept.**') &&
    agrees(s, { one: at(npv, at(best.set, 0)), best: best.v, next: next.v, gain, net: Math.abs(gain - fee) })
  );
}

export const wholeUnit = wholeQuestion(unitsFor('V05')(1, 'Five projects, two budgets', 'Net present values, a 0-1 programme, the best set, and an offer of more money', { build: patient(build, 800), verify }));
