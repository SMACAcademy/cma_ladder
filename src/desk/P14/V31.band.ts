/** V31.d2: a trust after a good year for shares: weights against a band, a sale back to the target, and a gift that does a part of the work. */
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, cells, grab, inr, near, patient, pickTrust, plain, rate, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;
const POLICIES = [[50, 40, 10], [60, 30, 10], [40, 50, 10], [55, 35, 10], [50, 45, 5], [45, 45, 10], [60, 35, 5]] as const;

function build(rng: Rng): DeskSheet | null {
  const [w, b, g] = rng.pick(POLICIES);
  const total = rng.int(4, 40) * 10 * LAKH;
  const returns = [rng.int(22, 45), rng.int(3, 8), rng.int(-6, 9)];
  const parts = [w, b, g].map((x, i) => (total * x * (100 + at(returns, i))) / 10_000);
  const now = parts.reduce((x, y) => x + y, 0);
  const width = rng.pick([3, 4, 5]);
  const weight = (100 * at(parts, 0)) / now;
  const gift = Math.round((now * rng.int(3, 14)) / 100 / LAKH) * LAKH;
  const later = (100 * at(parts, 0)) / (now + gift);
  const sale = at(parts, 0) - (w / 100) * now;
  const rest = at(parts, 0) - (w / 100) * (now + gift);
  const fee = rng.pick([0.5, 0.75, 1, 1.25, 1.5]);
  const [cost1, cost2] = [(sale * fee) / 100, (rest * fee) / 100];
  const inside = later <= w + width;
  if (!whole(...parts, sale, rest, cost1, cost2) || weight < w + width + 0.3 || rest <= 0.005 * now || Math.abs(later - w - width) < 0.2) return null;
  const trust = pickTrust(rng);
  const names = ['Shares', 'Bonds', 'Gold'];
  return {
    prompt: {
      text: `The ${trust} started the year with ${inr(total)}, divided by its policy. It trades when the weight of shares leaves a band of ${width} points on either side of the policy. The table shows the policy and the returns of the year. No money came in or went out. A gift of ${inr(gift)} has just been promised for tomorrow. Selling shares costs ${rate(fee)} of the sum, tax included. Buying bonds costs nothing.\n\n(a) What is each class worth now? Has the weight of shares left the band?\n(b) How much would have to be sold in shares today to come back to the policy, and what would this cost?\n(c) All of the gift is put into bonds tomorrow, and nothing is sold. What is the weight of shares then? How much would still have to be sold to reach the policy for shares, and what would this cost?\n(d) Advise the board. When would you sell in spite of the cost?`,
      tables: [table(['Class', 'Policy', 'Return of the year'], names.map((n, i) => [n, `${at([w, b, g], i)}%`, `${plain(at(returns, i))}%`]))],
    },
    conventions: ['All income of a class stays in this class.', 'Leave the cost out when you work out the weights.'],
    checkpoints: [
      amount('shares', 'Shares now', near(at(parts, 0)), 'Policy part × total, and then the return of the year.'),
      amount('total', 'All classes now', near(now), 'Let each class grow by its own return.'),
      amount('sale', 'Shares to sell today', near(sale), 'Shares now − policy part × total now.', (o) => near((o.shares ?? 0) - (w / 100) * (o.total ?? 0))),
      amount('rest', 'Shares to sell after the gift', near(rest), 'The gift makes the total larger, so the target for shares rises.', (o) => near((o.shares ?? 0) - (w / 100) * ((o.total ?? 0) + gift))),
      amount('saved', 'Cost saved by waiting for the gift', near(cost1 - cost2), 'Compare the costs of the two sales.', (o) => near((((o.sale ?? 0) - (o.rest ?? 0)) * fee) / 100)),
    ],
    answer: [
      {
        text: '**(a) After the year**',
        tables: [table(['Class', 'At the start (₹)', 'Now (₹)', 'Weight now'], [...names.map((n, i) => [n, inr(near((total * at([w, b, g], i)) / 100)).slice(2), `**${inr(near(at(parts, i))).slice(2)}**`, rate((100 * at(parts, i)) / now, 1)]), ['**Total**', inr(total).slice(2), `**${inr(near(now)).slice(2)}**`, '100%']])],
      },
      { text: `The band for shares runs from ${w - width}% to ${w + width}%. At ${rate(weight, 1)} the weight **has left the band**. Nobody has bought any shares: this is drift.` },
      { text: `**(b) Back to the policy today**\n${w}% of ${inr(near(now))} = ${inr(near((w / 100) * now))}. To sell: ${inr(near(at(parts, 0)))} − ${inr(near((w / 100) * now))} = **${inr(near(sale))}**. Cost: ${rate(fee)} of this = **${inr(near(cost1))}**.` },
      { text: `**(c) With the gift**\nTotal: ${inr(near(now + gift))}. Weight of shares: ${inr(near(at(parts, 0)))} ÷ ${inr(near(now + gift))} = **${rate(later, 1)}**, which is ${inside ? '**inside** the band again' : '**still outside** the band'}.\nStill to sell for the policy: ${inr(near(at(parts, 0)))} − ${w}% of ${inr(near(now + gift))} = **${inr(near(rest))}**. Cost: **${inr(near(cost2))}**, which is ${inr(near(cost1 - cost2))} less than in (b).` },
      {
        text: inside
          ? `**(d) Advice: wait one day, put the gift into bonds, and sell nothing.** The weight is then inside the band, and the rule of the trust asks for no trade. This saves ${inr(near(cost1))}. The risk stays a little above the plan, which the band allows.\nThe trust should sell in spite of the cost if the gift is in doubt, or if it needs cash soon and could not bear a fall of shares.`
          : `**(d) Advice: put the gift into bonds, and then sell shares for ${inr(near(rest))}.** The gift alone does not bring the weight back into the band. Used first, it saves ${inr(near(cost1 - cost2))}. A smaller sale, only down to the edge of ${w + width}%, would cost less still, but the next trade would come sooner.\nIf the gift is in doubt, the whole sale of (b) should be made at once.`,
      },
    ],
    guide: [
      step(1, `Shares of ${inr(near(at(parts, 0)))} and a total of ${inr(near(now))}`),
      step(1, `Weight of ${rate(weight, 1)}, outside the band`),
      step(1, `Sale of ${inr(near(sale))} and its cost of ${inr(near(cost1))}`),
      step(1, `Weight of ${rate(later, 1)} with the gift, held against the band`),
      step(1, `Smaller sale of ${inr(near(rest))} and the cost saved`),
      step(1, `Clear advice: ${inside ? 'gift into bonds and no sale' : 'gift first, then the smaller sale'}`),
      step(1, 'A case in which the trust should act at once'),
    ],
    watch: [
      'Measure the target by the total of today, and not by that of the start.',
      'New money raises the total, so the target for shares rises with it.',
      'A band allows small gaps. Do not sell for the sake of exactness.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [total, width, gift, fee] = [/year with ₹ ([\d,]+)/, /band of (\d+) points/, /gift of ₹ ([\d,]+)/, /shares costs ([\d.]+)%/].map((x) => grab(s, x)) as [number, number, number, number];
  const [policy, returns] = [cells(s, 1), cells(s, 2)];
  const parts = policy.map((p, i) => total * (p / 100) * (1 + at(returns, i) / 100));
  const now = parts.reduce((a, b) => a + b, 0);
  const w = at(policy, 0) / 100;
  const over = (t: number) => at(parts, 0) - w * t;
  const inside = at(parts, 0) / (now + gift) <= w + width / 100;
  return policy.reduce((a, b) => a + b, 0) === 100 && at(parts, 0) / now > w + width / 100
    && answerTextOf(s).includes(inside ? 'and sell nothing.**' : 'and then sell shares for')
    && agrees(s, { shares: near(at(parts, 0)), total: near(now), sale: near(over(now)), rest: near(over(now + gift)), saved: near((w * gift * fee) / 100) });
}

export const bandUnit = unitsFor('V31')(2, 'A gift, a band and a sale', 'Drift after a year, a sale back to the policy, the help of new money, and whether to sell at all', { build: patient(build, 4000), verify });
