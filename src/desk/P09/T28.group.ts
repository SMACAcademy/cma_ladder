/** T28.d3: items that fail suddenly. Average life, failures month by month, all group plans, and the choice. */
import { cheapest, costOneByOne, costsInGroups, failures } from '@/engine/operations/replacement';
import { at, cap, chancesOf, GROUP, lifeOf, lifeTable, pickLife, pickLot, short, upTo, wholeNumber, word } from '@/generators/T/T28.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const every = (m: number) => (m === 1 ? 'every month' : `every ${word(m)} months`);

function build(rng: Rng): DeskSheet | null {
  const lot = pickLot(rng);
  // The number that fails in a month in the long run is whole, and rounding month by month or only at the end gives the same numbers.
  const n = rng.step(800, 6000, 200);
  const pct = pickLife(rng, 4, (x) => {
    if (!wholeNumber(n / lifeOf(x))) return false;
    const steps = failures(n, chancesOf(x), { whole: true });
    return failures(n, chancesOf(x)).every((y, k) => Math.round(y) === at(steps, k) && Math.abs(y - Math.floor(y) - 0.5) >= 0.1);
  });
  if (pct === null) return null;
  const p = chancesOf(pct);
  const each = rng.step(20, 90, 5);
  const together = rng.int(Math.ceil(each * 0.1), Math.floor(each * 0.55));
  const single = Math.round(costOneByOne(n, p, each));
  const f = failures(n, p, { whole: true });
  const plans = costsInGroups(n, p, each, together, { whole: true });
  const best = cheapest(plans);
  const low = Math.round(best.average);
  if (plans.some((g) => g !== best && g.average < 1.01 * best.average)) return null;
  const gap = single - low;
  if (Math.abs(gap) < 0.03 * single) return null;
  const pays = gap > 0;
  const [f1, f2, f3, f4] = f as [number, number, number, number];
  const [p1, p2, p3, p4] = p as [number, number, number, number];
  return {
    prompt: {
      text: `${lot.where} hold ${num(n)} ${lot.many}. Replacing a ${lot.one} that has failed costs ${inr(each)}. If all are replaced on one day, the cost is ${inr(together)} for each. The table shows how long new ${lot.many} last.\n\n(a) What does it cost in a month on average, if each ${lot.one} is replaced only when it has failed?\n(b) All ${lot.many} are new today. How many fail in each of the next four months?\n(c) Find the monthly cost of replacing all together every month, every two, every three and every four months.\n(d) What do you advise?`,
      tables: [lifeTable(lot.many, pct)],
    },
    conventions: [GROUP, 'Round each number of failures to a whole number before you go on. Round monthly costs to the nearest rupee.'],
    checkpoints: [
      rupeeCheck('single', 'Replacing one by one: cost of a month', single, 'Number ÷ average life, times the cost of one.', undefined, 1),
      plainCheck('f2', 'Failures in the second month', f2, 'First ones in their second month, and replacements in their first.'),
      plainCheck('f3', 'Failures in the third month', f3, 'Three groups, each with the share of its own age.', (own) => Math.round(n * p3 + f1 * p2 + (own.f2 ?? 0) * p1)),
      rupeeCheck('group', 'Best group plan: cost of a month', low, 'One group replacement and all single ones up to then, divided by the months.', undefined, 1),
      rupeeCheck('gap', 'Difference between the best group plan and replacing one by one, for a month', Math.abs(gap), 'Compare both for the same length of time.', (own) => Math.abs((own.single ?? 0) - (own.group ?? 0)), 2),
    ],
    answer: [
      { text: `**(a) One by one**\nAverage life: ${pct.map((x, i) => `${i + 1} × ${short(x / 100)}`).join(' + ')} = **${short(lifeOf(pct))} months**.\nFailures in a month: ${num(n)} ÷ ${short(lifeOf(pct))} = ${num(Math.round(n / lifeOf(pct)))}. Cost: ${num(Math.round(n / lifeOf(pct)))} × ${inr(each)} = **${inr(single)} a month**.` },
      { text: `**(b) Failures month by month**\nEach group of ${lot.many} takes the share that fits its own age.\n- Month 1: ${num(n)} × ${short(p1)} = **${num(f1)}**\n- Month 2: ${num(n)} × ${short(p2)} + ${num(f1)} × ${short(p1)} = **${num(f2)}**\n- Month 3: ${num(n)} × ${short(p3)} + ${num(f1)} × ${short(p2)} + ${num(f2)} × ${short(p1)} = **${num(f3)}**\n- Month 4: ${num(n)} × ${short(p4)} + ${num(f1)} × ${short(p3)} + ${num(f2)} × ${short(p2)} + ${num(f3)} × ${short(p1)} = **${num(f4)}**` },
      {
        text: `**(c) Replacing all together**\nA group replacement costs ${num(n)} × ${inr(together)} = ${inr(n * together)}.`,
        tables: [{
          caption: 'All costs in ₹',
          head: ['Plan', 'Single failures', 'Their cost', 'With the group', 'Cost of a month'],
          rows: plans.map((g) => [cap(every(g.every)), num(g.failed), num(g.failed * each), num(g.total), g === best ? `**${num(low)}**` : num(Math.round(g.average))]),
        }],
      },
      {
        text: pays
          ? `**(d) Advice**\nThe best group plan costs ${inr(low)} a month, against ${inr(single)} for single replacement. Replace all ${lot.many} together **${every(best.every)}**, and those that fail in between one by one. This saves **${inr(gap)} a month**.`
          : `**(d) Advice**\nEven the best group plan costs ${inr(low)} a month, against ${inr(single)} for single replacement. Go on replacing the ${lot.many} **one by one**. This is cheaper by **${inr(-gap)} a month**. A group plan would pay only at a clearly lower price for each ${lot.one} in the group.`,
      },
    ],
    guide: [
      step(1, `Average life of ${short(lifeOf(pct))} months`),
      step(1, `One by one: ${inr(single)} a month`),
      step(1, `Failures in months 1 and 2: ${num(f1)} and ${num(f2)}`),
      step(1, `Failures in months 3 and 4: ${num(f3)} and ${num(f4)}`),
      step(1, `Group cost of ${inr(n * together)} and single failures added up for each plan`),
      step(1, `Monthly cost of each plan, the lowest being ${inr(low)}`),
      step(1, pays ? `Advises group replacement ${every(best.every)}, a saving of ${inr(gap)}` : `Advises single replacement, cheaper by ${inr(-gap)}`),
    ],
    watch: [
      'Replacements can fail too. From month 2 on, each month has more than one group.',
      'A group plan still pays for those that fail in between.',
      'Compare costs of one month, not the cost of a whole interval.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = grab(s, /hold ([\d,]+)/);
  const [each, together] = [grab(s, /failed costs ₹ ([\d,]+)/), grab(s, /cost is ₹ ([\d,]+)/)];
  const p = rowsOf(s).map((r) => Number.parseFloat(String(s.prompt.tables?.[0]?.rows[Number(r.id) - 1]?.[1])) / 100);
  // Follow every generation: started[t] items are put in at the end of month t.
  const started = [n, 0, 0, 0, 0];
  for (const t of upTo(4)) started[t] = Math.round(1e-7 + p.reduce((a, q, k) => a + (t - k - 1 >= 0 ? (started[t - k - 1] as number) * q : 0), 0));
  const cost = (m: number) => (n * together + each * started.slice(1, m + 1).reduce((a, b) => a + b, 0)) / m;
  const best = upTo(4).reduce((a, m) => (cost(m) < cost(a) ? m : a));
  const single = (n * each) / p.reduce((a, q, k) => a + q * (k + 1), 0);
  const advice = cost(best) < single ? `together **${every(best)}**` : '**one by one**';
  return (s.answer[3]?.text.includes(advice) ?? false)
    && agrees(s, { single: Math.round(single), f2: started[2] as number, f3: started[3] as number, group: Math.round(cost(best)), gap: Math.abs(Math.round(single) - Math.round(cost(best))) });
}

export const groupUnit = unitsFor('T28')(3, 'One by one or all together?', 'Average life, failures month by month, the monthly cost of each group plan, and advice', { build, verify });
