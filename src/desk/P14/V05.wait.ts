/** V05.d2: projects that can start now or in a year. The loss through waiting as the measure, for divisible and for whole projects, and the price of the limit. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { pvFactors } from '@/engine/finance/investment';
import { allSets } from '@/engine/investment/rationing';
import { letter, names } from '@/generators/V/V05.shared';
import type { DeskSheet } from '../types';
import { at, factorText, grab, sum } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const FIRMS = ['Kalpana Theatres', 'Udaan Schools', 'Prakash Lamps', 'Sneha Clinics', 'Trishul Tools', 'Bageshri Music House', 'Hariyali Farms'] as const;
const FOUR = [0, 1, 2, 3] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const k = rng.pick([10, 12, 14, 15]);
  const f = at(pvFactors(k, 1, 3), 0);
  const outlay = FOUR.map(() => rng.step(20, 80, 10) * LAKH);
  const now = outlay.map((o) => Math.round((o * rng.step(0.2, 0.55, 0.01)) / 50_000) * 50_000);
  // Some projects lose more than the year: a rival, a season, a grant that ends.
  const later = now.map((v) => Math.round((v * rng.pick([1, 1, 0.9, 0.7, 0.5])) / 10_000) * 10_000);
  const kept = later.map((v) => near(v * f));
  const loss = now.map((v, i) => v - at(kept, i));
  const need = sum(outlay);
  const budget = Math.round((need * rng.pick([0.5, 0.55, 0.6])) / (10 * LAKH)) * 10 * LAKH;
  const rate = (i: number) => at(loss, i) / at(outlay, i);
  const order = [...FOUR].sort((a, b) => rate(b) - rate(a));
  if (order.some((i, j) => j > 0 && rate(at(order, j - 1)) - rate(i) < 0.004)) return null;
  let left = budget;
  const share = [0, 0, 0, 0];
  for (const i of order) {
    share[i] = Math.min(1, left / at(outlay, i));
    left -= at(share, i) * at(outlay, i);
    if (left <= 0) break;
  }
  const cut = share.findIndex((x) => x > 0 && x < 1);
  if (cut < 0) return null;
  const split = near(sum(FOUR.map((i) => at(share, i) * at(now, i) + (1 - at(share, i)) * at(kept, i))));
  const total = (set: readonly number[]) => sum(FOUR.map((i) => (set.includes(i) ? at(now, i) : at(kept, i))));
  const sets = allSets(4).filter((s) => sum(s.map((i) => at(outlay, i))) <= budget).sort((a, b) => total(b) - total(a));
  const [best, second] = [sets[0] ?? [], sets[1] ?? []];
  const whole = total(best);
  const all = sum(now);
  const limit = all - whole;
  // The usual index, NPV now for each rupee, starts other projects.
  const usual = [...FOUR].sort((a, b) => at(now, b) / at(outlay, b) - at(now, a) / at(outlay, a));
  if (usual.slice(0, 2).join() === order.slice(0, 2).join() || whole - total(second) < 20_000 || split - whole < 5_000 || limit < 60_000) return null;
  const lift = rng.bool();
  const fee = Math.round((limit * rng.pick(lift ? [0.5, 0.6, 0.7] : [1.3, 1.4, 1.6])) / 10_000) * 10_000;
  const top = at(order, 0);
  if (!clean(at(loss, top), split, whole, limit) || fee === limit) return null;
  const full = order.filter((i) => at(share, i) === 1);
  const rest = budget - sum(full.map((i) => at(outlay, i)));
  const waits = FOUR.filter((i) => !best.includes(i));
  return {
    prompt: {
      text: `${firm} has four sound projects but only ${inr(budget)} for them this year. From next year on there is money enough. Each project can start now or in exactly one year, with the same outlay. The table shows its net present value for both cases, each measured **at the date of its own start**. Some projects lose buyers or a grant if they start late. The cost of capital is ${k}%.\n\n(a) Find the net present value that each project loses by waiting, in money of today. Put the projects in order for this year’s money.\n(b) Which plan has the highest total net present value if projects can be **split** between the two years? How high is it?\n(c) The same if each project starts **as a whole**, now or next year.\n(d) A financier would pay for everything that is short this year. In money of today, this would cost the firm ${inr(fee)} more than its own money. Should it accept, if projects are whole? What else should it think of?`,
      tables: [{ caption: 'Projects (₹)', head: ['Project', 'Outlay', 'NPV with a start now', 'NPV with a start in a year'], rows: FOUR.map((i) => [letter(i), num(at(outlay, i)), num(at(now, i)), num(at(later, i))]) }],
    },
    conventions: [`The factor for one year is ${factorText(f)}. Work to the nearest rupee.`, 'A part of a project has the same part of its outlay and of its net present value.'],
    checkpoints: [
      amount('loss', `Loss of project ${letter(top)} through waiting`, at(loss, top), 'Bring the net present value of a late start back to today, and subtract it from the one of a start now.'),
      amount('split', 'Highest total if projects can be split', split, 'Start projects in the order of loss for each rupee of outlay. What waits still adds its later value.', undefined, 0.0002),
      amount('whole', 'Highest total if projects start as a whole', whole, 'Compare the sets that this year’s money can pay for. All four projects add something in each case.'),
      amount('limit', 'What the limit costs the firm in case (c)', limit, 'What would all four add if they could start now?', (own) => all - (own.whole ?? 0)),
      amount('net', 'Difference between this cost and the price of the financier', Math.abs(limit - fee), 'Subtract the smaller from the larger one.', (own) => Math.abs((own.limit ?? 0) - fee)),
    ],
    answer: [
      {
        text: '**(a) What waiting costs**\nNo project is lost if it waits. So the money of this year should go where the delay would hurt most.',
        tables: [{ caption: 'Loss through a year of waiting (₹)', head: ['Project', 'Start now', 'Start in a year, seen today', 'Loss', 'Loss for each rupee of outlay', 'Order'], rows: FOUR.map((i) => [letter(i), num(at(now, i)), `${num(at(later, i))} × ${factorText(f)} = ${num(at(kept, i))}`, num(at(loss, i)), toDecimals(rate(i), 4), String(order.indexOf(i) + 1)]) }],
      },
      { text: `**(b) Projects can be split**\nStart ${names(full)} in full: ${inr(budget - rest)}. The other ${inr(rest)} pays for ${toDecimals(at(share, cut) * 100, 1)}% of ${letter(cut)}. All that is left starts next year.\nTotal: all four now would add ${inr(all)}. Lost by waiting: ${inr(all - split)}. Highest total: **${inr(split)}**.` },
      {
        text: '**(c) Whole projects**\nThe order can leave money unused, so sets are compared. A project that waits is counted with its later value.',
        tables: [{ caption: 'Best sets for this year (₹)', head: ['Start now', 'Outlay', 'Total of all four projects'], rows: sets.slice(0, 4).map((s) => [names(s), num(sum(s.map((i) => at(outlay, i)))), num(total(s))]) }],
      },
      { text: `**Start ${names(best)} now and ${names(waits)} next year.** Total: **${inr(whole)}**.` },
      {
        text: [
          `**(d) The financier**\nWithout the limit all four would start now and add ${inr(all)}. The limit costs ${num(all)} − ${num(whole)} = **${inr(limit)}**.`,
          lift ? `**Accept.** The price of ${inr(fee)} is ${inr(limit - fee)} below what the limit costs.` : `**Do not accept.** The price of ${inr(fee)} is ${inr(fee - limit)} above what the limit costs. It is cheaper to let ${names(waits)} wait.`,
          `The firm should also think of its people: can it run four projects at the same time? And a year of waiting has a good side that the figures do not show, as the firm learns more about the market before it spends.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Later net present values brought back to today'),
      step(1, `Loss of each project, ${inr(at(loss, top))} for ${letter(top)}`),
      step(1, `Order by loss for each rupee of outlay, with ${letter(top)} first`),
      step(1, `Plan and total with a split: ${inr(split)}`),
      step(1, `Whole projects: ${names(best)} now, total ${inr(whole)}`),
      step(1, `Cost of the limit ${inr(limit)}, compared with ${inr(fee)}`),
      step(0.5, lift ? 'Clear advice to accept' : 'Clear advice not to accept'),
      step(0.5, 'A point besides the figures, such as people or what is learnt by waiting'),
    ],
    watch: [
      'The later net present value is measured in a year. Discount it before you compare.',
      'Do not rank by the full net present value. Nothing is lost but the difference.',
      'Projects that wait still belong in the total.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))));
  const f = Number(/one year is (0\.\d+)/.exec(s.conventions.join(' '))?.[1]);
  const [budget, fee] = [grab(s, /only ₹ ([\d,]+) for them/), grab(s, /cost the firm ₹ ([\d,]+) more/)];
  const ps = rows.map(([o = 0, a = 0, b = 0]) => ({ o, a, loss: a - near(b * f) }));
  const all = sum(ps.map((p) => p.a));
  // Least loss: money goes rupee by rupee to the highest loss for each rupee.
  let left = budget;
  let lost = 0;
  const sorted = [...ps].sort((x, y) => y.loss / y.o - x.loss / x.o);
  for (const p of sorted) { const part = Math.max(0, Math.min(1, left / p.o)); left -= part * p.o; lost += (1 - part) * p.loss; }
  let least = Infinity;
  for (let m = 0; m < 16; m++) { const waits = ps.filter((_, i) => (m >> i) & 1); if (sum(ps.map((p) => p.o)) - sum(waits.map((p) => p.o)) <= budget) least = Math.min(least, sum(waits.map((p) => p.loss))); }
  return (s.answer[4]?.text ?? '').includes(least > fee ? '**Accept.**' : '**Do not accept.**') && agrees(s, { loss: sorted[0]?.loss ?? NaN, split: near(all - lost), whole: all - least, limit: least, net: Math.abs(least - fee) });
}

export const waitUnit = unitsFor('V05')(2, 'Four projects that can wait', 'Loss through waiting, the best start for divisible and for whole projects, and the price of the limit', { build: patient(build, 800), verify });
