/**
 * F21 figure templates: the extra outlay of a larger rival, the crossover rate, short budgets with divisible and with
 * whole projects, unequal lives, hurdle rates by risk, and adjusted present value. Each `check` works again from the
 * printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, pvFactor, shareOutBudget, wholeSets, type Project } from '@/engine/finance/investment';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import {
  FACTORS_GIVEN, PERCENT_1, RUPEES, YEAR_END, amounts, computedTextTemplate, err, factorText, figureTemplate, grab, npvVerdict, percents, pickCompany,
  readNumber, rupees, signedErrors, signedRupees, sum, twoMarks,
} from './finance.shared';

const at = <V>(xs: readonly V[], i: number) => xs[i] as V;
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6);
const thousand = (x: number) => Math.round(x / 1000) * 1000;
const RATES = [8, 10, 12, 14, 15, 16, 18] as const;
const NEAREST = 'Work to the nearest rupee.';
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
/** 'A', 'A and C', 'A, C and D' */
const names = (picks: readonly number[]): string => {
  const l = [...picks].sort((a, b) => a - b).map((i) => at(LETTERS, i));
  return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`;
};
const projectTable = (ps: readonly Project[]) => table(['Project', 'Outlay', 'NPV'], ps.map((p, i) => [at(LETTERS, i), rupees(p.outlay), signedRupees(p.npv)]));
const readProjects = (q: McqQuestion): Project[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ outlay: readNumber(r[1]), npv: readNumber(r[2]) * (/−/.test(r[2] ?? '') ? -1 : 1) }));
const byIndex = (ps: readonly Project[]) => ps.map((_, i) => i).sort((a, b) => at(ps, b).npv / at(ps, b).outlay - at(ps, a).npv / at(ps, a).outlay);
/** Takes whole projects in a given order, passing over any that no longer fits. */
function inOrder(ps: readonly Project[], order: readonly number[], budget: number): number[] {
  let left = budget;
  return order.filter((i) => {
    if (at(ps, i).outlay > left || at(ps, i).npv <= 0) return false;
    left -= at(ps, i).outlay;
    return true;
  });
}
const npvOf = (ps: readonly Project[], picks: readonly number[]) => sum(picks.map((i) => at(ps, i).npv));
const outlayOf = (ps: readonly Project[], picks: readonly number[]) => sum(picks.map((i) => at(ps, i).outlay));

// ---------------------------------------------------------------- c2: rivals

const extraOutlay = figureTemplate({
  id: 'F21.npv-of-the-extra-outlay',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.int(4, 8);
    const rate = rng.pick(RATES);
    const a = annuityFactor(rate, years, 3);
    const s = rng.step(60_000, 150_000, 10_000);
    const extra = rng.step(50_000, 140_000, 10_000);
    const l = s + extra;
    const S = thousand(s * a * rng.pick([0.78, 0.82, 0.86, 0.9, 0.94]));
    const D = thousand(extra * a * rng.pick([0.72, 0.78, 0.82, 0.86]));
    const answer = Math.round(extra * a - D);
    const small = Math.round(s * a - S);
    if (Math.abs(small - answer) < 2000) return null;
    return {
      text: `${pickCompany(rng)} can buy a small press for ${rupees(S)}, which brings in ${rupees(s)} a year, or a large press for ${rupees(S + D)}, which brings in ${rupees(l)} a year. Only one is needed. Both last ${years} years. At the cost of capital of ${rate}%, the annuity factor for ${years} years is ${factorText(a)}. What is the net present value of the extra outlay on the large press?`,
      conventions: [YEAR_END, 'All flows are after tax. Neither press has a value at the end.'],
      hints: ['Treat the difference between the two as a project of its own.'],
      working: [
        { title: 'Extra outlay', text: `${rupees(S + D)} − ${rupees(S)} = ${rupees(D)}` },
        { title: 'Extra cash a year', text: `${rupees(l)} − ${rupees(s)} = ${rupees(extra)}` },
        { title: 'Net present value', text: `${rupees(extra)} × ${factorText(a)} − ${rupees(D)} = ${rupees(answer)}` },
      ],
      explanation: `The extra money adds ${rupees(answer)}. So the large press has the higher NPV by just that sum, and it should be chosen.`,
      answer,
      errors: [
        err(answer + small, 'Gave the NPV of the large press as a whole.', 'The question asks only for the part that the extra outlay adds.', true),
        err(small, 'Gave the NPV of the small press.', 'That is what the company has without the extra outlay.'),
        err(extra * years - D, 'Did not discount the extra cash.', `The extra cash comes over ${years} years.`),
        err(Math.abs(Math.round(extra * a) - S), 'Set the extra cash against the price of the small press.', 'The extra cash belongs to the extra outlay.'),
        err(Math.round(extra * a), 'Stopped at the present value of the extra cash.', 'The extra outlay still has to come off.'),
      ],
    };
  },
  check: (q) => {
    const [S, s, L, l] = amounts(q) as [number, number, number, number];
    const a = grab(q, /years is (\d\.\d+)/);
    return Math.round(l * a - L) - Math.round(s * a - S);
  },
});

const crossover = computedTextTemplate({
  id: 'F21.rate-where-two-npvs-meet',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const years = rng.int(4, 9);
    const rates = rng.pick([[8, 10, 12, 14, 16], [10, 12, 14, 16, 18], [12, 14, 16, 18, 20], [10, 12, 15, 18, 20]] as const);
    const f = rates.map((r) => annuityFactor(r, years, 3));
    const k = rng.int(0, 3);
    const i = rng.int(k + 1, 4);
    const s = rng.step(20_000, 80_000, 10_000);
    const extra = rng.step(20_000, 80_000, 10_000);
    const [S, D] = [s * at(f, i), extra * at(f, k)];
    const needed = (S + D) / (s + extra);
    const others = [0, 1, 2, 3, 4].filter((x) => x !== k && x !== i);
    const [n1, n2] = rng.shuffle(others);
    const slip = (j: number) => {
      const pv = extra * at(f, j);
      return err(`${at(rates, j)}%`, `Took the factor ${factorText(at(f, j))} for the right one.`, `At ${at(rates, j)}%, the extra inflows are worth ${rupees(pv)}, against an extra outlay of ${rupees(D)}. So the two NPVs differ there.`);
    };
    return {
      text: `${pickCompany(rng)} compares two rivals that both last ${years} years. Project S costs ${rupees(S)} and brings in ${rupees(s)} a year. Project L costs ${rupees(S + D)} and brings in ${rupees(s + extra)} a year. The table gives annuity factors for ${years} years. At which cost of capital do the two have the same net present value?`,
      tables: [table(['Rate', 'Annuity factor'], rates.map((r, j) => [`${r}%`, factorText(at(f, j))]))],
      conventions: [YEAR_END],
      hints: ['Look at the difference between the two projects.', 'Extra outlay ÷ extra inflow gives a factor.'],
      working: [
        { title: 'Difference', text: `L costs ${rupees(D)} more and brings in ${rupees(extra)} more a year` },
        { title: 'Factor', text: `${rupees(D)} ÷ ${rupees(extra)} = ${factorText(at(f, k))}, which is the factor at ${at(rates, k)}%` },
      ],
      explanation: `Below ${at(rates, k)}% the extra outlay on L pays, and above it S has the higher NPV. (The IRR of S is ${at(rates, i)}%. That of L is lower, as its factor is ${factorText(needed)}.)`,
      correct: `${at(rates, k)}%`,
      errors: [err(`${at(rates, i)}%`, 'Gave the internal rate of return of S.', 'At that rate the NPV of S is nil. The NPV of L is below nil there.', true), slip(n1 as number), slip(n2 as number)],
    };
  },
  check: (q) => {
    const [S, s, L, l] = amounts(q) as [number, number, number, number];
    return q.prompt.tables?.[0]?.rows.find((r) => Math.abs((l - s) * Number(r[1]) - (L - S)) < 0.5)?.[0] ?? '';
  },
});

// ---------------------------------------------------------------- c3 and c4: a short budget

const splitBudget = figureTemplate({
  id: 'F21.npv-from-a-split-budget',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const ps = Array.from({ length: 4 }, (): Project => {
      const outlay = rng.step(200_000, 900_000, 100_000);
      return { outlay, npv: (outlay * rng.int(10, 48)) / 100 };
    });
    const budget = Math.round((outlayOf(ps, [0, 1, 2, 3]) * rng.pick([0.5, 0.55, 0.6, 0.65])) / 50_000) * 50_000;
    const shares = shareOutBudget(ps, budget);
    const value = (sh: readonly number[]) => sum(ps.map((p, i) => p.npv * at(sh, i)));
    const answer = value(shares);
    const cut = shares.findIndex((x) => x > 0 && x < 1);
    const full = shares.flatMap((x, i) => (x === 1 ? [i] : []));
    if (cut < 0 || full.length < 1 || new Set(ps.map((p) => p.npv / p.outlay)).size < 4 || new Set(ps.map((p) => p.npv)).size < 4) return null;
    // The same sharing in another order.
    const along = (order: readonly number[]) => {
      let left = budget;
      return sum(order.map((i) => {
        const part = Math.min(1, left / at(ps, i).outlay);
        left -= part * at(ps, i).outlay;
        return part * at(ps, i).npv;
      }));
    };
    const order = byIndex(ps);
    const used = outlayOf(ps, full);
    const slips = [
      err(Math.round(along(ps.map((_, i) => i).sort((a, b) => at(ps, b).npv - at(ps, a).npv))), 'Took the projects in order of NPV.', 'Money is short, so what counts is the NPV on each rupee of outlay.', true),
      err(npvOf(ps, [...full, cut]), `Counted the whole NPV of project ${at(LETTERS, cut)}.`, 'Only a part of it can be paid for, and it brings the same part of its NPV.'),
      err(npvOf(ps, full), `Left out project ${at(LETTERS, cut)}.`, 'The projects can be split, so the rest of the budget can go into a part of it.'),
      err(Math.round(along(ps.map((_, i) => i).sort((a, b) => at(ps, a).outlay - at(ps, b).outlay))), 'Took the cheapest projects first.', 'A small outlay is no sign of value. Rank by NPV on each rupee.'),
    ];
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} has ${rupees(budget)} to invest this year. The four projects below are independent of each other, and any part of a project can be taken up, with the same part of its NPV. What is the highest total net present value that the budget can bring?`,
      tables: [projectTable(ps)],
      conventions: ['All outlays fall due now. The limit applies to this year only, and a project cannot be put off.', NEAREST],
      hints: ['Rank the projects by NPV ÷ outlay.', 'The last one may fit only in part.'],
      working: [
        { title: 'NPV on each rupee', text: order.map((i) => `${at(LETTERS, i)} ${toDecimals(at(ps, i).npv / at(ps, i).outlay, 2)}`).join(', ') },
        { title: 'Taken in full', text: `${names(full)}, for ${rupees(used)}, with an NPV of ${rupees(npvOf(ps, full))}` },
        { title: `Part of ${at(LETTERS, cut)}`, text: `${rupees(budget - used)} ÷ ${rupees(at(ps, cut).outlay)} × ${rupees(at(ps, cut).npv)} = ${rupees(at(shares, cut) * at(ps, cut).npv)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `Each rupee goes where it adds the most. The budget runs out within project ${at(LETTERS, cut)}.`,
      answer: Math.round(answer),
      errors: slips,
    };
  },
  check: (q) => {
    const [ps, budget] = [readProjects(q), amounts(q)[0] as number];
    return sum(shareOutBudget(ps, budget).map((x, i) => x * at(ps, i).npv));
  },
});

const bestSet = computedTextTemplate({
  id: 'F21.best-set-of-whole-projects',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const ps = Array.from({ length: 4 }, (): Project => {
      const outlay = rng.step(200_000, 900_000, 50_000);
      return { outlay, npv: (outlay * rng.int(12, 45)) / 100 };
    });
    const budget = Math.round((outlayOf(ps, [0, 1, 2, 3]) * rng.pick([0.5, 0.55, 0.6, 0.65, 0.7])) / 50_000) * 50_000;
    const sets = wholeSets(ps, budget);
    const best = at(sets, 0);
    const greedy = inOrder(ps, byIndex(ps), budget);
    const top = names(best.picks);
    if (names(greedy) === top || best.picks.length < 2 || best.npv - at(sets, 1).npv < 0.02 * best.npv) return null;
    const over = wholeSets(ps, 1e9).filter((s) => s.outlay > budget && s.npv > best.npv && s.picks.length <= 3);
    const total = (picks: readonly number[]) => `${names(picks)} cost ${rupees(outlayOf(ps, picks))} together and add ${rupees(npvOf(ps, picks))}`;
    const second = sets.find((s) => names(s.picks) !== top && names(s.picks) !== names(greedy) && s.picks.length > 1);
    if (over.length === 0 || second === undefined || greedy.length < 2) return null;
    const tooDear = rng.pick(over);
    return {
      text: `${pickCompany(rng)} has ${rupees(budget)} to invest. The four projects below are independent of each other, and each is taken as a whole or not at all. Which projects should be chosen?`,
      tables: [projectTable(ps)],
      conventions: ['All outlays fall due now. Money that is not used brings no NPV.'],
      hints: ['Which sets fit the budget?', 'Compare their total NPV.'],
      working: [
        { title: 'Best set that fits', text: total(best.picks) },
        { title: 'In order of the index', text: total(greedy) },
        { title: 'Another set', text: total(second.picks) },
      ],
      explanation: `Of all the sets that cost ${rupees(budget)} or less, ${top} have the highest total NPV.`,
      correct: top,
      errors: [
        err(names(greedy), 'Took the projects in order of the profitability index.', `${total(greedy)}. That uses the budget less well.`, true),
        err(names(tooDear.picks), 'Went over the budget.', `That set costs ${rupees(tooDear.outlay)}, which is more than there is.`),
        err(names(second.picks), 'Stopped the search too early.', `That set fits, but it adds only ${rupees(second.npv)}.`),
      ],
    };
  },
  check: (q) => names(at(wholeSets(readProjects(q), amounts(q)[0] as number), 0).picks),
});

const rivalsInBudget = figureTemplate({
  id: 'F21.best-use-of-a-budget-with-conditions',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const ps = Array.from({ length: 5 }, (): Project => {
      const outlay = rng.step(200_000, 800_000, 50_000);
      return { outlay, npv: (outlay * rng.int(12, 45)) / 100 };
    });
    // Project E is a duty: it costs money, adds no value, and has to be done.
    ps[4] = { outlay: rng.step(100_000, 250_000, 50_000), npv: -rng.step(10_000, 40_000, 5000) };
    const duty = at(ps, 4);
    const free = ps.slice(0, 4);
    const budget = Math.round((outlayOf(ps, [0, 1, 2, 3, 4]) * rng.pick([0.55, 0.6, 0.65, 0.7])) / 50_000) * 50_000;
    const left = budget - duty.outlay;
    const best = at(wholeSets(free, left, [[0, 1]]), 0);
    const clash = at(wholeSets(free, left), 0);
    const noDuty = at(wholeSets(free, budget, [[0, 1]]), 0);
    // In order of the index, with the second of the two rivals passed over.
    const ranked = byIndex(free);
    const allowed = ranked.filter((i) => i > 1 || i === ranked.find((x) => x < 2));
    const greedy = inOrder(free, allowed, left);
    const answer = best.npv + duty.npv;
    const second = wholeSets(free, left, [[0, 1]]).find((s) => s.npv < best.npv && names(s.picks) !== names(greedy));
    if (best.picks.length < 2 || second === undefined || names(greedy) === names(best.picks) || answer <= 0) return null;
    const byRank = rng.bool();
    return {
      text: `${pickCompany(rng)} has ${rupees(budget)} to invest. Projects A and B would use the same plot of land, so only one of them can be carried out. Project E is a safety measure that the law demands. Each project is taken as a whole or not at all. What is the highest total net present value of the year’s programme, with project E in it?`,
      tables: [projectTable(ps)],
      conventions: ['All outlays fall due now. Money that is not used brings no NPV.'],
      hints: ['Pay for project E first.', 'Then compare the sets that fit the rest and do not hold both A and B.'],
      working: [
        { title: 'Left after E', text: `${rupees(budget)} − ${rupees(duty.outlay)} = ${rupees(left)}` },
        { title: 'Best set for the rest', text: `${names(best.picks)}, costing ${rupees(best.outlay)}, with an NPV of ${rupees(best.npv)}` },
        { title: 'With E', text: `${rupees(best.npv)} − ${rupees(-duty.npv)} = ${rupees(answer)}` },
      ],
      explanation: `No other programme that keeps to the budget, the land and the law adds more than ${names(best.picks)} with E.`,
      answer,
      errors: [
        err(npvOf(free, greedy) + duty.npv, 'Filled the budget in order of the profitability index.', `That gives ${names(greedy)} with E. Another set that fits adds more, so whole projects need a comparison of sets.`, byRank || undefined),
        err(best.npv, 'Left out the NPV of project E.', 'It lowers the total, and it cannot be avoided.', !byRank || undefined),
        err(second.npv + duty.npv, 'Stopped the search too early.', `That is the total for ${names(second.picks)} with E. Another set adds more.`),
        err(clash.npv + duty.npv, 'Took both A and B.', 'They need the same land, so a set with both is not possible.'),
        err(noDuty.npv, 'Spent the whole budget without project E.', 'The law demands E, and its outlay comes out of the same budget.'),
        err(best.npv - 2 * duty.npv - duty.npv, 'Added the NPV of project E.', 'It is negative, so it comes off.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const ps = readProjects(q);
    const sets = wholeSets(ps, amounts(q)[0] as number, [[0, 1]]).filter((s) => s.picks.includes(4));
    return at(sets, 0).npv;
  },
});

// ---------------------------------------------------------------- c5 and c6: unequal lives

const yearlyValue = figureTemplate({
  id: 'F21.value-for-each-year',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.int(3, 8);
    const rate = rng.pick(RATES);
    const span = [years - 1, years, years + 1];
    const f = span.map((y) => annuityFactor(rate, y, 3));
    const npv = rng.step(80_000, 450_000, 10_000);
    const answer = Math.round(npv / at(f, 1));
    return {
      text: `A machine of ${pickCompany(rng)} lasts ${years} years and has a net present value of ${rupees(npv)} at ${rate}%. It will be replaced by the same kind of machine again and again. What is its equivalent annual value?`,
      tables: [table(['Years', `Annuity factor at ${rate}%`], span.map((y, i) => [String(y), factorText(at(f, i))]))],
      conventions: [NEAREST],
      hints: ['Which equal yearly sum, over the life of the machine, has this present value?'],
      working: [{ title: 'Equivalent annual value', text: `${rupees(npv)} ÷ ${factorText(at(f, 1))} = ${rupees(answer)}` }],
      explanation: `${rupees(answer)} at the end of each of the ${years} years is worth ${rupees(npv)} today. The figure can be set beside that of a machine with another life.`,
      answer,
      errors: [
        err(Math.round(npv / years), 'Divided the NPV by the number of years.', 'That leaves out interest. Later sums are worth less, so the equal sum has to be larger.', true),
        err(Math.round(npv / at(f, 0)), 'Used the factor for one year less.', `The value is spread over the whole life of ${years} years.`),
        err(Math.round(npv / at(f, 2)), 'Used the factor for one year more.', `The machine lasts ${years} years, so nothing falls in the year after.`),
        err(Math.round(npv * at(f, 1)), 'Multiplied by the factor.', 'Multiplying turns a yearly sum into a present value. Here the present value is known.'),
        err(Math.round((npv * rate) / 100), 'Took one year’s interest on the NPV.', 'That would fit a machine that lasts for ever.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) / Number(q.prompt.tables?.[0]?.rows.find((r) => Number(r[0]) === grab(q, /lasts (\d+) years/))?.[1]),
});

const more = (n: number) => `${n > 0 ? 'P' : 'Q'}, by ${rupees(Math.abs(n))} a year`;
const twoLives = computedTextTemplate({
  id: 'F21.which-life-gives-more-a-year',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const [short, long] = rng.pick([[3, 5], [3, 6], [4, 6], [4, 7], [5, 8], [3, 7], [4, 9]] as const);
    const rate = rng.pick(RATES);
    const flip = rng.bool();
    const [p, q] = flip ? [long, short] : [short, long];
    const [fp, fq] = [annuityFactor(rate, p, 3), annuityFactor(rate, q, 3)];
    const base = rng.step(120_000, 300_000, 10_000);
    const ratio = (annuityFactor(rate, long, 3) / annuityFactor(rate, short, 3)) * rng.pick([0.82, 0.88, 1.12, 1.18]);
    const other = Math.round((base * ratio) / 10_000) * 10_000;
    const [np, nq] = flip ? [other, base] : [base, other];
    const [ap, aq] = [Math.round(np / fp), Math.round(nq / fq)];
    const answer = ap - aq;
    if (Math.abs(np - nq) < 10_000) return null;
    const errors = signedErrors(rng, answer, [
      err(Math.round(np / p) - Math.round(nq / q), 'Divided each NPV by its number of years.', 'An average without interest does not give the equal yearly sum. Divide by the annuity factor.', true),
      err(Math.round((np - nq) / fq), 'Spread both NPVs over the life of Q.', `P lasts ${p} years, so its own factor is needed.`),
      err(Math.round((np - nq) / fp), 'Spread both NPVs over the life of P.', `Q lasts ${q} years, so its own factor is needed.`),
      err(Math.round(np / fq) - Math.round(nq / fp), 'Exchanged the two factors.', 'Each NPV goes with the factor for its own life.'),
    ], more, { mistake: 'Named the wrong machine.', why: 'The higher yearly value is the better one.' });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} will always need one machine of a certain kind. Machine P lasts ${p} years and has a net present value of ${rupees(np)}. Machine Q lasts ${q} years and has a net present value of ${rupees(nq)}. At the cost of capital of ${rate}%, the annuity factor for ${p} years is ${factorText(fp)} and that for ${q} years is ${factorText(fq)}. Which machine is better, and by how much a year?`,
      conventions: ['Each machine would be replaced by its own kind, at the same prices.', NEAREST],
      hints: ['Turn each NPV into an equal yearly sum over the life of that machine.'],
      working: [
        { title: 'Machine P', text: `${rupees(np)} ÷ ${factorText(fp)} = ${rupees(ap)} a year` },
        { title: 'Machine Q', text: `${rupees(nq)} ÷ ${factorText(fq)} = ${rupees(aq)} a year` },
        { title: 'Difference', text: `${rupees(Math.max(ap, aq))} − ${rupees(Math.min(ap, aq))} = ${rupees(Math.abs(answer))}` },
      ],
      explanation: `${answer > 0 ? 'P' : 'Q'} adds more for each year of service. ${(np > nq) === (answer > 0) ? 'Here it also has the higher NPV.' : 'The other one has the higher NPV only because it runs for longer.'}`,
      correct: more(answer),
      errors,
    };
  },
  check: (q) => {
    const [np, nq] = amounts(q) as [number, number];
    return more(Math.round(np / grab(q, /annuity factor for \d years is (\d\.\d+)/)) - Math.round(nq / grab(q, /that for \d years is (\d\.\d+)/)));
  },
});

const commonLife = figureTemplate({
  id: 'F21.npv-over-a-common-life',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [life, span] = rng.pick([[2, 6], [3, 9], [4, 12], [5, 15], [3, 12], [2, 8]] as const);
    const rate = rng.pick(RATES);
    const npv = rng.step(60_000, 300_000, 10_000);
    const starts = Array.from({ length: span / life }, (_, i) => i * life);
    const f = (y: number) => (y === 0 ? 1 : pvFactor(rate, y, 3));
    const answer = npv * sum(starts.map(f));
    const n = starts.length;
    if (!whole(answer)) return null;
    return {
      text: `Machine M of ${pickCompany(rng)} lasts ${life} years and has a net present value of ${rupees(npv)} at ${rate}%. To compare it with a machine that lasts ${span} years, the company supposes that M is bought ${n} times in a row, each time with the same cash flows. What is the net present value of M over the ${span} years?`,
      tables: [table(['Year', `Factor at ${rate}%`], [...new Set([1, 2, ...starts.slice(1), span])].sort((a, b) => a - b).map((y) => [String(y), factorText(f(y))]))],
      conventions: ['Each new machine is bought on the day on which the old one ends its life.', FACTORS_GIVEN],
      hints: ['When does the second machine start?', 'The NPV of each machine is a sum at the date on which it is bought.'],
      working: [
        ...starts.map((y, i) => ({ title: `Machine ${i + 1}`, text: y === 0 ? `bought now: ${rupees(npv)}` : `bought at the end of year ${y}: ${rupees(npv)} × ${factorText(f(y))} = ${rupees(npv * f(y))}` })),
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `Over ${span} years the ${n} machines together add ${rupees(answer)}. This can be set beside the NPV of the longer-lived machine.`,
      answer,
      errors: [
        err(npv * n, `Multiplied the NPV by ${n}.`, 'The later machines are bought years from now, so their NPVs have to be discounted.', true),
        err(npv * sum(starts.map((y) => f(y + life))), 'Discounted each NPV from the end of the machine’s life.', 'An NPV belongs to the date on which the machine is bought.'),
        err(npv * (1 + sum(starts.slice(1).map((_, i) => f(i + 1)))), 'Discounted the later machines for 1 year, 2 years and so on.', `A new machine is bought only every ${life} years.`),
        err(npv * (1 + f(life)), `Counted two machines only.`, `${span} years need ${n} machines of ${life} years each.`),
        err(npv * n * f(span), `Discounted all the NPVs from year ${span}.`, 'The first machine is bought now, and the others long before that year.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [life, span] = [grab(q, /lasts (\d+) years and/), grab(q, /that lasts (\d+) years/)];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    let total = 1;
    for (let y = life; y < span; y += life) total += Number(rows.find((r) => Number(r[0]) === y)?.[1]);
    return total * (amounts(q)[0] as number);
  },
});

const cheaper = (n: number) => `X, with ${rupees(Math.abs(n))} less`.replace('X', n > 0 ? 'X' : 'Y');
const sixYears = computedTextTemplate({
  id: 'F21.cost-of-six-years-of-service',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const rate = rng.pick(RATES);
    const [f2, f3, f4] = [2, 3, 4].map((y) => pvFactor(rate, y, 3)) as [number, number, number];
    const a6 = annuityFactor(rate, 6, 3);
    const px = rng.step(100_000, 260_000, 10_000);
    const py = px + rng.step(20_000, 150_000, 10_000);
    const [rx, ry] = [rng.step(30_000, 90_000, 2000), rng.step(30_000, 90_000, 2000)];
    const [cx, cy] = [px * (1 + f2 + f4) + rx * a6, py * (1 + f3) + ry * a6];
    const answer = Math.round(cy - cx);
    if (rx === ry || Math.abs(answer) < 5000 || Math.abs(answer) > 120_000) return null;
    const errors = signedErrors(rng, answer, [
      err(Math.round(2 * py + ry * a6 - 3 * px - rx * a6), 'Did not discount the prices of the later machines.', 'They are paid 2, 3 or 4 years from now.', true),
      err(Math.round(py * (1 + f3) - px * (1 + f2 + f4)), 'Left out the running costs.', 'They differ between the two machines, so they matter.'),
      err(Math.round(py + ry * a6 - px - rx * a6), 'Counted only the first machine of each kind.', 'Within 6 years, X is bought three times and Y twice.'),
      err(Math.round(py * (1 + f3) + 6 * ry - px * (1 + f2 + f4) - 6 * rx), 'Did not discount the running costs.', 'They fall due over six years and take the annuity factor.'),
    ], cheaper, { mistake: 'Named the wrong machine.', why: 'The lower present value of costs is the better one.' });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} needs a pump for the next 6 years. Pump X costs ${rupees(px)}, lasts 2 years and costs ${rupees(rx)} a year to run. Pump Y costs ${rupees(py)}, lasts 3 years and costs ${rupees(ry)} a year to run. Worn-out pumps are replaced by the same kind. At ${rate}%, the factors are ${factorText(f2)} for year 2, ${factorText(f3)} for year 3 and ${factorText(f4)} for year 4, and the annuity factor for 6 years is ${factorText(a6)}. Which pump serves the 6 years at the lower present value of costs?`,
      conventions: ['Prices do not change. A pump has no value at the end. Running costs are paid at the end of each year. Ignore tax.', NEAREST],
      hints: ['On which dates is each pump bought within the 6 years?'],
      working: [
        { title: 'Prices of X', text: `${rupees(px)} × (1 + ${factorText(f2)} + ${factorText(f4)}) = ${rupees(px * (1 + f2 + f4))}` },
        { title: 'X with running costs', text: `${rupees(px * (1 + f2 + f4))} + ${rupees(rx)} × ${factorText(a6)} = ${rupees(cx)}` },
        { title: 'Prices of Y', text: `${rupees(py)} × (1 + ${factorText(f3)}) = ${rupees(py * (1 + f3))}` },
        { title: 'Y with running costs', text: `${rupees(py * (1 + f3))} + ${rupees(ry)} × ${factorText(a6)} = ${rupees(cy)}` },
      ],
      explanation: `Six years of pump ${answer > 0 ? 'X' : 'Y'} cost ${rupees(Math.abs(answer))} less in today’s money.`,
      correct: cheaper(answer),
      errors,
    };
  },
  check: (q) => {
    const [px, rx, py, ry] = amounts(q) as [number, number, number, number];
    const f = (y: number) => grab(q, new RegExp(`(\\d\\.\\d+) for year ${y}`));
    const a = grab(q, /6 years is (\d\.\d+)/);
    return cheaper(Math.round(py + py * f(3) + ry * a - (px + px * f(2) + px * f(4) + rx * a)));
  },
});

// ---------------------------------------------------------------- c7: hurdle rates

const otherDivision = figureTemplate({
  id: 'F21.rate-of-the-other-division',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const w = rng.pick([20, 25, 30, 40, 60, 70, 75, 80]);
    const a = rng.int(8, 18);
    const answer = rng.int(8, 20);
    const group = (w * a + (100 - w) * answer) / 100;
    if (Math.abs(a - answer) < 3) return null;
    // Each pair has the steadier trade first.
    const pair = rng.pick([['cement', 'software'], ['tea', 'hotel'], ['power', 'film'], ['paper', 'airline'], ['warehouse', 'game'], ['pipe', 'fashion']] as const);
    const [first, second] = answer > a ? pair : [pair[1], pair[0]];
    return {
      text: `${pickCompany(rng)} has two divisions. The ${first} division makes up ${w}% of the group’s value, and the ${second} division the rest. The cost of capital of the whole group is ${group}%. For the risk of the ${first} business, investors ask for ${a}%. Which hurdle rate fits the ${second} division?`,
      conventions: ['The group’s cost of capital is the average of its divisions’ rates, weighted by their value.'],
      hints: ['How much of the group’s rate comes from the first division?'],
      working: [
        { title: `Share of the ${first} division`, text: `${w}% × ${a}% = ${toDecimals((w * a) / 100, 2)}%` },
        { title: 'Left for the other', text: `${group}% − ${toDecimals((w * a) / 100, 2)}% = ${toDecimals(group - (w * a) / 100, 2)}%` },
        { title: 'Its rate', text: `÷ ${toDecimals((100 - w) / 100, 2)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `The ${second} division is ${answer > a ? 'riskier' : 'safer'} than the ${first} division. Judged at the group’s ${group}%, its projects would be accepted too ${answer > a ? 'easily' : 'rarely'}.`,
      answer,
      errors: [
        err(2 * group - a, 'Gave both divisions the same weight.', `The ${first} division is ${w}% of the group and not half.`, true),
        err(group, 'Used the rate of the group.', 'That is an average of two different risks.'),
        err((100 * group - (100 - w) * a) / w, 'Exchanged the two weights.', `${w}% belongs to the ${first} division.`),
        err(group - (w * a) / 100, 'Stopped before dividing by the weight.', `That part comes from only ${100 - w}% of the value.`),
        err((a + group) / 2, 'Took the middle of the two rates given.', 'The group’s rate lies between the two divisions, so the missing rate is on its other side.'),
      ].filter((e) => e.value > 2),
    };
  },
  check: (q) => {
    const [w, group, a] = percents(q) as [number, number, number];
    return (100 * group - w * a) / (100 - w);
  },
});

const rightRate = computedTextTemplate({
  id: 'F21.verdict-at-the-right-rate',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const years = rng.int(4, 8);
    const [own, group] = rng.pick([[9, 12], [10, 13], [9, 14], [16, 12], [18, 13], [17, 14], [20, 15], [11, 15]] as const);
    const [fo, fg] = [annuityFactor(own, years, 3), annuityFactor(group, years, 3)];
    const yearly = rng.step(80_000, 300_000, 10_000);
    const gap = Math.abs(yearly * (fo - fg));
    // The outlay lies between the two present values, so the two rates give opposite verdicts.
    const outlay = thousand(Math.min(fo, fg) * yearly + gap * rng.pick([0.3, 0.4, 0.6, 0.7]));
    const answer = Math.round(yearly * fo - outlay);
    const errors = signedErrors(rng, answer, [
      err(Math.round(yearly * fg - outlay), 'Used the average rate of the group.', 'The division has another risk than the group as a whole, so its own rate applies.', true),
      err(Math.round((yearly * (fo + fg)) / 2 - outlay), 'Averaged the results at the two rates.', 'The rate of the group plays no part here. The risk of the project counts.'),
      err(Math.round(yearly * annuityFactor(own, years - 1, 3) - outlay), 'Left out the cash of the last year.', `The project brings in cash for ${years} years.`),
      err(Math.round(yearly * annuityFactor(own, years + 1, 3) - outlay), 'Counted one year too many.', `The project brings in cash for ${years} years.`),
    ], npvVerdict, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    const safer = own < group;
    return {
      text: `${pickCompany(rng)} is a group with a cost of capital of ${group}%. Its ${safer ? 'warehouse division has steady rents' : 'toy division has very uncertain sales'}, and listed companies in that trade have a cost of capital of ${own}%. The division plans a project that costs ${rupees(outlay)} and brings in ${rupees(yearly)} a year for ${years} years, after tax. The annuity factor for ${years} years is ${factorText(fg)} at ${group}% and ${factorText(fo)} at ${own}%. What should the group do?`,
      conventions: [YEAR_END, NEAREST],
      hints: ['Which of the two rates matches the risk of this project?'],
      working: [
        { title: 'Rate', text: `${own}%, as the project has the risk of that trade` },
        { title: 'Net present value', text: `${rupees(yearly)} × ${factorText(fo)} − ${rupees(outlay)} = ${signedRupees(answer)}` },
      ],
      explanation: `At the group’s ${group}%, the NPV would be ${signedRupees(yearly * fg - outlay)}, with the opposite verdict. One rate for all would ${safer ? 'turn down a sound, safe project' : 'let in a project that does not pay for its risk'}.`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check: (q) => {
    const [outlay, yearly] = amounts(q) as [number, number];
    return npvVerdict(Math.round(yearly * grab(q, /% and (\d\.\d+) at/) - outlay));
  },
});

const rateByPayback = computedTextTemplate({
  id: 'F21.npv-at-a-rate-set-by-payback',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const base = rng.pick([10, 11, 12]);
    const life = rng.pick([6, 7, 8]);
    const rates = [base, base + 3, base + 6];
    const f = rates.map((r) => annuityFactor(r, life, 3));
    const tax = rng.pick([25, 30]);
    const dep = rng.step(60_000, 150_000, 10_000);
    const scale = rng.pick([2.4, 2.6, 2.8, 3.2, 3.4, 3.6, 3.8, 4.2, 4.4, 4.6]);
    const outlay = dep * life;
    const yearly = Math.round((outlay / scale - (dep * tax) / 100) / (1 - tax / 100) / 5000) * 5000;
    const flow = yearly - ((yearly - dep) * tax) / 100;
    const years = outlay / flow;
    if (Math.abs(years - 3) < 0.05 || Math.abs(years - 4) < 0.05 || yearly - dep < 15_000) return null;
    const band = years <= 3 ? 0 : years <= 4 ? 1 : 2;
    const byCash = outlay / yearly <= 3 ? 0 : outlay / yearly <= 4 ? 1 : 2;
    const npv = (i: number, x = flow) => Math.round(x * at(f, i) - outlay);
    const answer = npv(band);
    const other = band === 0 ? 1 : band === 2 ? 1 : rng.pick([0, 2]);
    const errors = signedErrors(rng, answer, [
      err(npv(other), `Used the rate of ${at(rates, other)}%.`, `A payback of ${toDecimals(years, 2)} years calls for ${at(rates, band)}%.`, true),
      err(npv(byCash, yearly), 'Left out tax.', 'Payback and NPV both rest on cash flow after tax.'),
      err(npv(band, flow - dep), 'Used the profit and not the cash flow.', 'Depreciation is not a payment, so it has to be added back.'),
      err(npv(band, (yearly * (100 - tax)) / 100), 'Left out the tax saved by depreciation.', 'Tax is charged after depreciation.'),
    ], npvVerdict, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} takes a longer payback as a sign of higher risk, and sets its discount rate by the table. A machine costs ${rupees(outlay)} and lasts ${life} years, with no value at the end. It brings in a cash profit of ${rupees(yearly)} a year, before depreciation and tax. The tax rate is ${tax}%. What should the company do?`,
      tables: [table(['Payback', 'Discount rate', `Annuity factor, ${life} years`], [['Up to 3 years', `${rates[0]}%`, factorText(at(f, 0))], ['Over 3 and up to 4 years', `${rates[1]}%`, factorText(at(f, 1))], ['Over 4 years', `${rates[2]}%`, factorText(at(f, 2))]])],
      conventions: ['Depreciation is by equal amounts, for tax as well.', 'For payback, cash comes in evenly. For NPV, it comes at the end of each year.', NEAREST],
      hints: ['First find the cash flow after tax.', 'Its payback tells you the rate.'],
      working: [
        { title: 'Depreciation', text: `${rupees(outlay)} ÷ ${life} = ${rupees(dep)}` },
        { title: 'Cash flow after tax', text: `${rupees(yearly)} − ${tax}% of ${rupees(yearly - dep)} = ${rupees(flow)}` },
        { title: 'Payback and rate', text: `${rupees(outlay)} ÷ ${rupees(flow)} = ${toDecimals(years, 2)} years, so ${at(rates, band)}%` },
        { title: 'Net present value', text: `${rupees(flow)} × ${factorText(at(f, band))} − ${rupees(outlay)} = ${signedRupees(answer)}` },
      ],
      explanation: `The payback picks the rate, and the NPV at that rate decides. It is ${signedRupees(answer)}.`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check: (q) => {
    const [cost, cash] = amounts(q) as [number, number];
    const dep = cost / grab(q, /lasts (\d+) years/);
    const flow = cash - ((cash - dep) * (percents(q)[0] as number)) / 100;
    const row = cost / flow <= 3 ? 0 : cost / flow <= 4 ? 1 : 2;
    return npvVerdict(Math.round(flow * Number(q.prompt.tables?.[0]?.rows[row]?.[2]) - cost));
  },
});

// ---------------------------------------------------------------- c8: adjusted present value

const taxOnLoan = figureTemplate({
  id: 'F21.pv-of-tax-saved-on-a-loan',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([3, 4]);
    const part = rng.step(100_000, 500_000, 50_000);
    const loan = part * years;
    const rate = rng.pick([8, 9, 10, 11, 12]);
    const tax = rng.pick([25, 30, 40]);
    const f = Array.from({ length: years }, (_, i) => pvFactor(rate, i + 1, 3));
    const interest = f.map((_, i) => ((loan - i * part) * rate) / 100);
    const saved = interest.map((x) => (x * tax) / 100);
    const pv = (xs: readonly number[]) => Math.round(sum(xs.map((x, i) => x * at(f, i))));
    const answer = pv(saved);
    return {
      text: `${pickCompany(rng)} will borrow ${rupees(loan)} at ${rate}% for a project. The loan is repaid in ${years} equal instalments, one at the end of each year, with the interest of that year. The tax rate is ${tax}%. What is the present value of the tax saved on the interest?`,
      tables: [table(['Year', `Factor at ${rate}%`], f.map((x, i) => [String(i + 1), factorText(x)]))],
      conventions: ['Interest is charged on the loan outstanding at the start of the year.', 'The tax saving is discounted at the rate of the loan. The company has enough profit to use it.', NEAREST],
      hints: ['How much of the loan is left at the start of each year?'],
      working: interest.map((x, i) => ({ title: `Year ${i + 1}`, text: `${rate}% of ${rupees(loan - i * part)} = ${rupees(x)}; tax saved ${rupees(at(saved, i))} × ${factorText(at(f, i))} = ${rupees(at(saved, i) * at(f, i))}` })),
      explanation: `Interest falls as the loan is repaid, and so does the tax saved on it. In today’s money the savings are worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(pv(f.map(() => at(saved, 0))), 'Charged interest on the whole loan every year.', `The loan falls by ${rupees(part)} a year.`, true),
        err(sum(saved), 'Did not discount the savings.', 'They come year by year, so later ones are worth less today.'),
        err(pv(interest.map((x) => (x * (100 - tax)) / 100)), 'Found the interest after tax.', 'The question asks for the tax saved, which is the other part.'),
        err(pv(saved.map((x) => x - (part * rate * tax) / 10_000)), 'Took the loan at the end of each year.', 'Interest runs on what was owed during the year, before the instalment.'),
        err(pv(interest), 'Stopped at the interest itself.', `Only ${tax}% of it is saved in tax.`),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [rate, tax] = percents(q) as [number, number];
    const loan = amounts(q)[0] as number;
    const f = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
    return f.reduce((s, x, i) => s + (((loan * (f.length - i)) / f.length) * rate * tax * x) / 10_000, 0);
  },
});

const apvVerdict = (n: number) => `${n > 0 ? 'Accept' : 'Reject'}, as it is ${signedRupees(n)}`;
const adjusted = computedTextTemplate({
  id: 'F21.adjusted-present-value',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const years = rng.int(4, 8);
    const [ke, kd] = [rng.pick([14, 15, 16, 18]), rng.pick([9, 10, 11, 12])];
    const [ae, ad] = [annuityFactor(ke, years, 3), annuityFactor(kd, years, 3)];
    const issue = rng.pick([4, 5, 10]);
    const gross = rng.step(400_000, 1_200_000, 100_000);
    const shares = (gross * (100 - issue)) / 100;
    const cost = gross - shares;
    const loan = rng.step(300_000, 900_000, 50_000);
    const outlay = shares + loan;
    const tax = rng.pick([25, 30, 40]);
    const saved = (loan * kd * tax) / 10_000;
    const target = rng.pick([-1, 1]) * rng.step(10_000, 60_000, 5000);
    const yearly = Math.round((outlay + cost - saved * ad + target) / ae / 1000) * 1000;
    const base = yearly * ae - outlay;
    const answer = Math.round(base - cost + saved * ad);
    // Half a rupee would be rounded differently in the step and in the total.
    if (Math.abs(((saved * ad) % 1) - 0.5) < 1e-6) return null;
    const byShare = Math.round((shares * issue) / 100);
    const errors = signedErrors(rng, answer, [
      err(Math.round(base + saved * ad), 'Left out the cost of issuing the shares.', 'It is paid only because of the project, so it comes off.', true),
      err(Math.round(base - cost), 'Left out the tax saved on the loan.', 'The loan is part of the plan, and its interest lowers the tax bill.'),
      err(Math.round(base - byShare + saved * ad), 'Took the issue cost on the money needed.', `The cost is ${issue}% of what is raised, and ${rupees(shares)} has to be left after it.`),
      err(Math.round(base - cost + (loan * kd * ad) / 100), 'Counted the whole interest as a saving.', `Only the tax on it is saved, at ${tax}%.`),
      err(Math.round(base - cost + saved * years), 'Did not discount the tax saved.', 'It comes year by year.'),
    ], apvVerdict, { mistake: 'Changed the sign of the total.', why: 'Base-case NPV, less the issue cost, plus the tax saved.' });
    if (errors === null) return null;
    return {
      text: `A project of ${pickCompany(rng)} costs ${rupees(outlay)} and brings in ${rupees(yearly)} a year for ${years} years, after tax. The company will borrow ${rupees(loan)} of the outlay at ${kd}%, and repay it in one sum at the end of year ${years}. For the rest it will issue shares, and the cost of the issue is ${issue}% of the sum raised. Shareholders would ask for ${ke}% if there were no debt. The tax rate is ${tax}%. The annuity factor for ${years} years is ${factorText(ae)} at ${ke}% and ${factorText(ad)} at ${kd}%. What does the adjusted present value say?`,
      conventions: [YEAR_END, 'The yearly inflow is worked out as if there were no loan.', 'The tax saved on interest is discounted at the rate of the loan. The issue cost brings no tax relief.', NEAREST],
      hints: ['Start with the NPV at the rate for a project without debt.', 'The issue has to bring in the sum needed after its own cost.'],
      working: [
        { title: 'Base-case NPV', text: `${rupees(yearly)} × ${factorText(ae)} − ${rupees(outlay)} = ${signedRupees(base)}` },
        { title: 'Issue cost', text: `${rupees(shares)} ÷ ${toDecimals((100 - issue) / 100, 2)} = ${rupees(gross)} raised, so ${rupees(cost)}` },
        { title: 'Tax saved a year', text: `${rupees(loan)} × ${kd}% × ${tax}% = ${rupees(saved)}` },
        { title: 'Its present value', text: `${rupees(saved)} × ${factorText(ad)} = ${rupees(saved * ad)}` },
        { title: 'Adjusted present value', text: `${signedRupees(base)} − ${rupees(cost)} + ${rupees(saved * ad)} = ${signedRupees(answer)}` },
      ],
      explanation: `With the effects of financing added, the project is worth ${signedRupees(answer)}.`,
      correct: apvVerdict(answer),
      errors,
    };
  },
  check: (q) => {
    const [outlay, yearly, loan] = amounts(q) as [number, number, number];
    const [kd, issue, , tax] = percents(q) as [number, number, number, number];
    const [ae, ad] = [grab(q, /years is (\d\.\d+)/), grab(q, /% and (\d\.\d+) at/)];
    const raised = (outlay - loan) / (1 - issue / 100);
    return apvVerdict(Math.round(yearly * ae - outlay - (raised * issue) / 100 + (loan * kd * tax * ad) / 10_000));
  },
});

export const figureTemplates: Template[] = [
  extraOutlay, yearlyValue, otherDivision,
  crossover, splitBudget, bestSet, twoLives, commonLife, rightRate, taxOnLoan,
  rivalsInBudget, sixYears, rateByPayback, adjusted,
].map((t) => twoMarks(t));

