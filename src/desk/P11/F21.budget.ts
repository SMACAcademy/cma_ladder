/** F21.d2: one short budget, spent on divisible projects, then on whole ones, and the price of the limit. */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, shareOutBudget, wholeSets } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, factorText, grab, inColumn, rupeeCheck, signed, sum, tidy } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const NAMES = ['A', 'B', 'C', 'D', 'E'] as const;
const letter = (i: number): string => NAMES[i as 0];
const list = (picks: readonly number[]) => {
  const l = [...picks].sort((a, b) => a - b).map((i) => letter(i));
  return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`;
};

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const k = rng.pick([10, 12, 14, 15, 16]);
  const years = rng.int(5, 8);
  const a = annuityFactor(k, years, 3);
  const weak = rng.int(0, 4);
  const outlay = Array.from({ length: 5 }, () => rng.step(200_000, 900_000, 50_000));
  const cash = outlay.map((c, i) => Math.round(((c / a) * (i === weak ? rng.pick([0.85, 0.9]) : 1 + rng.int(8, 45) / 100)) / 5000) * 5000);
  const ps = outlay.map((c, i) => ({ outlay: c, npv: Math.round(at(cash, i) * a - c) }));
  const good = [0, 1, 2, 3, 4].filter((i) => (ps[i]?.npv ?? 0) > 0);
  const need = sum(good.map((i) => at(outlay, i)));
  const budget = Math.round((need * rng.pick([0.5, 0.55, 0.6, 0.65])) / 50_000) * 50_000;
  const npv = (i: number) => ps[i]?.npv ?? 0;
  if (good.length !== 4 || npv(weak) > -10_000 || good.some((i) => npv(i) < 15_000)) return null;
  const index = (i: number) => (npv(i) + at(outlay, i)) / at(outlay, i);
  const order = [...good].sort((x, y) => index(y) - index(x));
  if (order.slice(1).some((x, j) => index(order[j] ?? 0) - index(x) < 0.01)) return null;
  const shares = shareOutBudget(ps, budget);
  const cut = shares.findIndex((x) => x > 0 && x < 1);
  const full = order.filter((i) => at(shares, i) === 1);
  if (cut < 0 || full.length === 0) return null;
  const left = budget - sum(full.map((i) => at(outlay, i)));
  const part = Math.round(tidy((left / at(outlay, cut)) * npv(cut)));
  const split = sum(full.map(npv)) + part;
  const sets = wholeSets(ps, budget);
  const [best, second] = [sets[0], sets[1]];
  if (!best || !second || best.picks.length < 2 || best.npv - second.npv < 5000) return null;
  // The order of the index must not find the best set.
  let rest = budget;
  const ranked = order.filter((i) => at(outlay, i) <= rest && ((rest -= at(outlay, i)), true));
  if (list(ranked) === list(best.picks)) return null;
  const all = sum(good.map(npv));
  if (!clean(all, split, best.npv, split - best.npv, all - best.npv) || split - best.npv < 2000 || all - best.npv < 10_000) return null;
  const top = order[0] as number;

  return {
    prompt: {
      text: `${firm} has ${inr(budget)} for new projects this year. Five projects are on offer, and none of them affects another. Each costs the sum shown now and brings in the same cash each year for ${years} years, after tax. The cost of capital is ${k}%, and the annuity factor is ${factorText(a)}.\n\n(a) Find the net present value and the profitability index of each project.\n(b) How should the budget be spent if a part of any project can be taken up?\n(c) How should it be spent if each project is taken whole or not at all?\n(d) The board set the limit itself. What does it cost the owners in case (c)?`,
      tables: [{ head: ['Project', 'Outlay (₹)', 'Cash a year (₹)'], rows: outlay.map((c, i) => [letter(i), num(c), num(at(cash, i))]) }],
    },
    conventions: ['Cash comes in at the end of each year. A part of a project brings the same part of its net present value.', 'The limit holds for this year only, and a project that is not taken up now is lost. Work to the nearest rupee.'],
    checkpoints: [
      rupeeCheck('top', `Net present value of project ${letter(top)}`, npv(top), 'Yearly cash × annuity factor, less the outlay.', undefined, 2),
      rupeeCheck('all', 'Total net present value of every project worth taking up', all, 'Add up the net present values, but leave out a project that would lower the total.', undefined, 5),
      rupeeCheck('split', 'Highest total if projects can be split', split, 'Follow the order of the index until the money runs out.', undefined, 5),
      rupeeCheck('whole', 'Highest total if projects are taken whole', best.npv, 'List the sets that fit the budget, and compare their totals.', undefined, 5),
      rupeeCheck('lost', 'Value lost because projects cannot be split', split - best.npv, 'Compare the two totals.', (o) => (o.split ?? 0) - (o.whole ?? 0), 5),
      rupeeCheck('limit', 'What the limit costs the owners in case (c)', all - best.npv, 'What could have been earned without the limit?', (o) => (o.all ?? 0) - (o.whole ?? 0), 5),
    ],
    answer: [
      { text: '**(a) Net present value and index**', tables: [{
        head: ['Project', 'Outlay (₹)', 'Present value of cash (₹)', 'NPV (₹)', 'Index', 'Rank'],
        rows: outlay.map((c, i) => [letter(i), num(c), num(c + npv(i)), inColumn(npv(i)), toDecimals(index(i), 3), i === weak ? 'Reject' : String(order.indexOf(i) + 1)]),
      }] },
      { text: `Project ${letter(weak)} has a net present value of ${signed(npv(weak))}, so it is out, whatever the budget. The other four together would add ${inr(all)}, but they need ${inr(need)}.` },
      { text: `**(b) Projects that can be split**\nIn order of the index: take ${list(full)} in full, for ${inr(budget - left)}. The remaining ${inr(left)} pays for ${num(left)} ÷ ${num(at(outlay, cut))} = ${toDecimals((left / at(outlay, cut)) * 100, 1)}% of ${letter(cut)}.\nTotal: ${inr(sum(full.map(npv)))} + ${inr(part)} = **${inr(split)}**.` },
      { text: `**(c) Whole projects**\nThe index is no longer a safe guide, so sets are compared.`, tables: [{
        head: ['Set', 'Outlay (₹)', 'Total NPV (₹)'],
        rows: [...sets.slice(0, 4).map((x) => [list(x.picks), num(x.outlay), num(x.npv)]), ...(sets.slice(0, 4).some((x) => list(x.picks) === list(ranked)) ? [] : [[`${list(ranked)} (order of the index)`, num(sum(ranked.map((i) => at(outlay, i)))), num(sum(ranked.map(npv)))]])],
      }] },
      { text: `The best set is **${list(best.picks)}**, with **${inr(best.npv)}**. It costs ${inr(best.outlay)}${best.outlay === budget ? ' and uses the whole budget' : `, and ${inr(budget - best.outlay)} stays unused`}.\nIf projects cannot be split, ${inr(split)} − ${inr(best.npv)} = ${inr(split - best.npv)} is lost.` },
      { text: `**(d) The price of the limit**\n${inr(all)} − ${inr(best.npv)} = **${inr(all - best.npv)}** in today’s money. This is soft rationing, as the board could lift the limit. It should ask whether its reasons, such as few managers or a wish to borrow less, are worth that sum. It might also look for a partner to share a project.` },
    ],
    guide: [
      step(1, 'Net present values of the five projects'),
      step(0.5, 'Index of each project'),
      step(0.5, `Project ${letter(weak)} rejected`),
      step(1, `Order of the index followed, with a part of ${letter(cut)}`),
      step(1, `Total of ${inr(split)} for projects that can be split`),
      step(1, 'Sets that fit the budget compared'),
      step(1, `Best set, ${list(best.picks)}, with ${inr(best.npv)}`),
      step(1, 'Cost of the limit, and a comment on soft rationing'),
    ],
    watch: [
      'The highest net present value is not the first choice when money is short. What each rupee adds is what counts.',
      'With whole projects, the order of the index can leave money idle. Check other sets.',
      'Do not fill the rest of the budget with a project whose net present value is negative.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [budget, a] = [g(/has ₹ ([\d,]+) for/), g(/factor is (\d\.\d+)/)];
  const ps = (s.prompt.tables?.[0]?.rows ?? []).map((r) => {
    const [cost, cash] = [1, 2].map((i) => Number((r[i] ?? '').replace(/,/g, ''))) as [number, number];
    return { cost, npv: Math.round(cash * a - cost) };
  });
  const sound = ps.filter((p) => p.npv > 0);
  const all = sum(sound.map((p) => p.npv));
  // Split: hand out the money in steps of ₹ 10,000, each to the best project with room left.
  const room = [...sound].sort((x, y) => y.npv / y.cost - x.npv / x.cost).flatMap((p) => Array.from({ length: p.cost / 10_000 }, () => (p.npv / p.cost) * 10_000));
  const split = Math.round(tidy(sum(room.slice(0, budget / 10_000))));
  const best = (i: number, left: number): number => {
    const p = sound[i];
    if (!p) return 0;
    return Math.max(best(i + 1, left), p.cost <= left ? p.npv + best(i + 1, left - p.cost) : 0);
  };
  const whole = best(0, budget);
  const topOne = [...sound].sort((x, y) => y.npv / y.cost - x.npv / x.cost)[0]?.npv ?? NaN;
  return agrees(s, { top: topOne, all, split, whole, lost: split - whole, limit: all - whole });
}

export const budgetUnit = unitsFor('F21')(2, 'Five projects and too little money', 'NPV and index, a short budget with divisible and with whole projects, and the cost of the limit', { build, verify });
