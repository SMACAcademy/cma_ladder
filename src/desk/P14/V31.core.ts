/** V31.d3: a pension fund with dear active managers: three ways to hold its shares, costs, expected income, the lead that is needed, and advice. */
import { table } from '@/content/rich';
import { satelliteNeeds } from '@/engine/investment/allocation';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, grab, inr, near, patient, pickTrust, plain, rate, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const money = rng.pick([4, 5, 6, 8, 10, 12, 15, 20, 25]) * 100 * LAKH;
  const index = rng.int(20, 28) / 2;
  const [cheap, active, best] = [rng.pick([0.1, 0.15, 0.2, 0.25, 0.3]), rng.int(10, 18) / 10, rng.int(14, 24) / 10];
  const part = rng.pick([15, 20, 25, 30, 40]) / 100;
  const leadAll = rng.int(1, 9) / 10;
  const leadBest = rng.int(5, 30) / 10;
  const need = satelliteNeeds(part, cheap, best);
  // Against a core alone, a satellite has to earn only what it costs more.
  const gainOfBest = part * (leadBest - best + cheap);
  const income = [index - cheap, index + leadAll - active, index + part * leadBest - part * best - (1 - part) * cheap].map((r) => (money * r) / 100) as [number, number, number];
  const costs = [money * cheap, money * active, money * (part * best + (1 - part) * cheap)].map((x) => x / 100) as [number, number, number];
  // The text always speaks of points, so a lead of exactly one point is left out.
  if ([leadBest, best - cheap, need].some((x) => Math.abs(x - 1) < 0.005) || !whole(...income, ...costs) || Math.abs(gainOfBest) < 0.08 || active - cheap <= leadAll + 0.15) return null;
  const mixed = gainOfBest > 0;
  const top = mixed ? income[2] : income[0];
  const move = rng.pick([0.3, 0.4, 0.5, 0.6, 0.8]);
  const change = (money * move) / 100;
  const more = top - income[1];
  const months = (12 * change) / more;
  if (!whole(change, more) || months > 30 || months < 2) return null;
  const trust = pickTrust(rng);
  const row = (n: string, i: 0 | 1 | 2) => [n, inr(near(costs[i])).slice(2), inr(near(income[i] + costs[i])).slice(2), `**${inr(near(income[i])).slice(2)}**`];
  return {
    prompt: {
      text: `The ${trust} has ${inr(money)} in shares. The index of the market is expected to return ${rate(index)}. The trust compares three ways:\n- **Way 1:** an index fund for all the money, at a cost of ${rate(cheap)} a year.\n- **Way 2, as today:** eight active managers, at ${rate(active)} a year. Before costs, they are expected to beat the index by ${plain(leadAll)} points.\n- **Way 3:** ${plain((1 - part) * 100)}% in the index fund and ${plain(part * 100)}% with the best manager, at ${rate(best)} a year. This manager is expected to beat the index by ${plain(leadBest)} points before costs.\n\n(a) What does each way cost in a year?\n(b) Which income is expected in a year after costs?\n(c) By how many points must the best manager beat the index before costs so that way 3 is just as good as way 1? And so that way 3 just equals the index itself?\n(d) Leaving the active managers costs ${rate(move)} of all the money once. After how many months is this earned back with the best way?\n(e) Advise the trust. Which of these figures would you trust least?`,
    },
    conventions: ['Costs are measured on the money at the start of the year. The index fund earns the return of the index before its cost.', 'Ignore tax.'],
    checkpoints: [
      amount('cost2', 'Yearly cost of way 2', near(costs[1]), 'One rate on all the money.'),
      amount('cost3', 'Yearly cost of way 3', near(costs[2]), 'Two parts, each with its own rate.'),
      amount('income1', 'Expected income of way 1', near(income[0]), 'Return of the index less the cost.'),
      amount('income2', 'Expected income of way 2', near(income[1]), 'Index + lead − cost, on all the money.', (o) => near((money * (index + leadAll)) / 100 - (o.cost2 ?? 0))),
      amount('income3', 'Expected income of way 3', near(income[2]), 'The lead is earned on the small part only.', (o) => near((money * (index + part * leadBest)) / 100 - (o.cost3 ?? 0))),
    ],
    answer: [
      {
        text: '**(a) and (b) Costs and expected income**',
        tables: [table(['Way', 'Cost (₹)', 'Income before costs (₹)', 'Income after costs (₹)'], [row('1: index fund', 0), row('2: eight managers', 1), row('3: core and best manager', 2)])],
      },
      { text: `Way 3 costs ${rate(cheap)} of ${inr(near(money * (1 - part)))} and ${rate(best)} of ${inr(near(money * part))}: **${inr(near(costs[2]))}**. Its lead of ${plain(leadBest)} points is earned on ${inr(near(money * part))} only.` },
      { text: `**(c) The lead that is needed**\n- **As good as way 1:** the core is the same in both ways. The rest must earn its higher cost: ${plain(best)} − ${plain(cheap)} = **${plain(best - cheap, 2)} points**.\n- **As good as the index itself:** all costs fall on the small part: (${plain(1 - part)} × ${plain(cheap)} + ${plain(part)} × ${plain(best)}) ÷ ${plain(part)} = **${plain(need, 2)} points**.` },
      { text: `**(d) Cost of the change**\n${rate(move)} of ${inr(money)} = ${inr(near(change))}. Way ${mixed ? 3 : 1} brings ${inr(near(top))} − ${inr(near(income[1]))} = ${inr(near(more))} a year more than today. The cost is earned back after 12 × ${inr(near(change))} ÷ ${inr(near(more))} = **${plain(months, 1)} months**.` },
      {
        text: [
          `**(e) Advice: ${mixed ? 'way 3, a core with the best manager' : 'way 1, the index fund alone'}**`,
          mixed ? `The expected lead of ${plain(leadBest)} points is above the ${plain(best - cheap, 2)} points that are needed. The trust pays for active work only where it expects something from it.` : `The expected lead of ${plain(leadBest)} points is below the ${plain(best - cheap, 2)} points that are needed. Even the best manager is expected to cost more than the lead brings.`,
          'Way 2 is the weakest. Eight managers together hold nearly the whole market, but at a high price.',
          `**Least to be trusted:** the leads of ${plain(leadAll)} and ${plain(leadBest)} points. The costs are certain, but a lead of the past may have been luck. ${mixed ? 'If the best manager falls short, the damage is small, as only a part of the money is there.' : 'Should the trust find good reasons for a higher lead, way 3 can be looked at again.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Costs of ${inr(near(costs[0]))}, ${inr(near(costs[1]))} and ${inr(near(costs[2]))}`),
      step(1, `Income of ${inr(near(income[0]))} for way 1 and ${inr(near(income[1]))} for way 2`),
      step(1, `Income of ${inr(near(income[2]))} for way 3, with the lead on the small part only`),
      step(1, `Lead of ${plain(best - cheap, 2)} points to equal way 1, and of ${plain(need, 2)} points to equal the index`),
      step(1, `Change earned back after ${plain(months, 1)} months`),
      step(1, `Clear advice for way ${mixed ? 3 : 1}, from the lead that is needed`),
      step(1, 'Costs are certain, but leads are not'),
    ],
    watch: [
      'The lead of the best manager works on a part of the money, and not on all of it.',
      'Two questions, two limits: as good as the index fund, and as good as the index.',
      'Set the cost of the change against the gain of a year, and not against the whole income.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [money, index, cheap, active, leadAll, part, best, leadBest] = [/has ₹ ([\d,]+) in shares/, /to return ([\d.]+)%/, /at a cost of ([\d.]+)%/, /managers, at ([\d.]+)%/, /beat the index by ([\d.]+) points\.\n/, /and ([\d.]+)% with the best/, /best manager, at ([\d.]+)%/, /beat the index by ([\d.]+) points before/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number];
  const small = (money * part) / 100;
  const core = money - small;
  const [one, two, three] = [money * (index - cheap), money * (index + leadAll - active), core * (index - cheap) + small * (index + leadBest - best)].map((x) => near(x / 100)) as [number, number, number];
  return answerTextOf(s).includes(three > one ? 'Advice: way 3' : 'Advice: way 1') && Math.max(one, three) > two
    && agrees(s, { cost2: near((money * active) / 100), cost3: near((core * cheap + small * best) / 100), income1: one, income2: two, income3: three });
}

export const coreUnit = unitsFor('V31')(3, 'Eight managers, or a core and one', 'Costs and expected income of three ways to hold shares, the lead that is needed, the cost of a change, and advice', { build: patient(build, 4000), verify });
