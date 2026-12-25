/** K12.d4: a whole question. The lowest bid for a contract, the clerk's bid from full cost, four bids with their chances, and the year after. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { best, grab, pick, rupeeCheck, statement } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const JOBS = [
  { buyer: 'A temple trust', job: 'forty steel gates', metal: 'Steel', stock: 'Primer', usual: 'window grills' },
  { buyer: 'A port', job: 'a covered loading shed', metal: 'Steel', stock: 'Roof bolts', usual: 'farm sheds' },
  { buyer: 'A metro company', job: 'sixty ticket counters', metal: 'Sheet metal', stock: 'Hinges', usual: 'office cabins' },
  { buyer: 'A stadium', job: 'a row of light towers', metal: 'Steel pipe', stock: 'Clamps', usual: 'street lamp posts' },
  { buyer: 'A fishing cooperative', job: 'twelve ice boxes on wheels', metal: 'Aluminium', stock: 'Foam sheets', usual: 'milk vans' },
  { buyer: 'A zoo', job: 'a walk-through bird cage', metal: 'Steel mesh', stock: 'Zinc paint', usual: 'factory fences' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const j = rng.pick(JOBS);
  const metal = 5000 * rng.int(60, 180);
  const [old, again] = [1000 * rng.int(20, 60), 1000 * rng.int(20, 70)];
  const team = 100 * rng.int(12, 30);
  const idle = 100 * rng.int(4, 18);
  const [wage, lost] = [rng.step(120, 200, 10), rng.step(60, 200, 10)];
  const [help, pay] = [100 * rng.int(4, 12), rng.step(70, 110, 10)];
  const [over, share] = [rng.step(20, 60, 10), rng.step(80, 160, 10)];
  const buy = 10_000 * rng.int(12, 40);
  const sell = 10_000 * Math.round((buy * rng.pick([0.4, 0.5, 0.6, 0.7])) / 10_000);
  const spent = 1000 * rng.int(12, 40);
  const add = rng.pick([10, 15, 20]);
  const busy = team - idle;
  const hour = wage + lost;
  const low = metal + again + busy * hour + help * pay + (team + help) * over + buy - sell;
  const full = metal + old + team * wage + help * pay + (team + help) * (over + share) + buy;
  const clerk = Math.round(full * (100 + add)) / 100;
  const next = low + idle * hour;
  const first = Math.ceil(low / 50_000) * 50_000 + 50_000 * rng.int(0, 2);
  const by = 50_000 * rng.int(1, 3);
  const bids = [0, 1, 2, 3].map((i) => first + i * by);
  const chance = rng.pick([[90, 70, 45, 20], [80, 65, 50, 20], [95, 80, 40, 15], [85, 60, 45, 30], [90, 75, 60, 20]]);
  const worth = bids.map((b, i) => Math.round((b - low) * pick(chance, i)) / 100);
  const top = best(worth);
  const [w1, w2] = [...worth].sort((x, y) => y - x) as [number, number];
  const bid = pick(bids, top);
  if (busy < 300 || old === again || !clean(...worth, clerk) || w1 - w2 < 0.05 * w1 || worth[0] === undefined || worth[0] < 2000 || Math.abs(clerk - bid) < 20_000 || Math.abs(bid - next) < 10_000) return null;
  const row = (label: string, a: number, b: number): [string, number, number] => [label, a, b];

  return {
    prompt: {
      text: `${j.buyer} asks ${firm} for one bid for ${j.job}. Drawings for the bid have already cost ${inr(spent)}. The job needs:\n- ${j.metal}, to be bought for ${inr(metal)}.\n- ${j.stock} from stock, once bought for ${inr(old)}. Usual work needs such stock all the time, and it would now cost ${inr(again)} to replace.\n- ${num(team)} hours of the skilled team, paid ${inr(wage)} an hour. The team is kept and paid in any case. It has ${num(idle)} idle hours. The other hours would be taken from ${j.usual}, which contribute ${inr(lost)} an hour after wages and variable overhead.\n- ${num(help)} hours of helpers, taken on for this job at ${inr(pay)} an hour.\n- Variable overhead of ${inr(over)} for each hour of the team and the helpers. Fixed overhead is charged at ${inr(share)} for each such hour, but it does not change.\n- A welding machine for ${inr(buy)}, which can be sold for ${inr(sell)} after the job.\n\nThe clerk proposes full cost plus ${add}%, with the whole price of the machine and the fixed overhead in it. The drawings are left out.\n\n(a) What is the lowest bid that leaves the firm no worse off?\n(b) What bid does the clerk propose? Name three faults in it.\n(c) From earlier bids, the firm has judged its chances as shown. Which of the four bids has the highest expected contribution?\n(d) The buyer says that a like job may follow next year at the same price. The team will then have no idle hours, and the machine would have to be bought and sold again. What would be the lowest bid then? Recommend a bid for this year.`,
      tables: [{ caption: 'Chances of winning', head: ['Bid', 'Chance'], rows: bids.map((b, i) => [inr(b), `${pick(chance, i)}%`]) }],
    },
    conventions: ['Expected contribution is the bid less the lowest bid, multiplied by the chance of winning. Leave tax and interest out.', 'Other costs of a job next year would be as they are now.'],
    checkpoints: [
      rupeeCheck('team', 'Cost of the skilled team that belongs in the bid', busy * hour, 'Only the hours taken from usual work count. What does the firm lose for each, when the wages are paid in any case?'),
      rupeeCheck('low', 'Lowest bid', low, 'Take only what changes if the job is won.', (o) => (o.team ?? 0) + low - busy * hour, 1),
      rupeeCheck('clerk', 'Bid proposed by the clerk', clerk, `Full cost with all wages, both overheads and the whole machine, plus ${add}%.`),
      rupeeCheck('worth', 'Highest expected contribution', w1, 'Take the lowest bid off each of the four, then multiply by the chance.', (o) => Math.max(...bids.map((b, i) => ((b - (o.low ?? 0)) * pick(chance, i)) / 100)), 1),
      rupeeCheck('next', 'Lowest bid next year', next, 'Which hours have to come from usual work then?', (o) => (o.low ?? 0) + idle * hour, 1),
    ],
    answer: [
      {
        text: `**(a) and (b) The two bids side by side**\nSkilled team: ${num(team)} − ${num(idle)} = ${num(busy)} hours come from usual work. Each gives up a contribution of ${inr(lost)}. The wages of ${inr(wage)} are paid in any case, and there is no longer usual work to bring them back. So the job must make good ${inr(hour)} an hour: **${inr(busy * hour)}**.`,
        tables: [
          statement('Lowest bid and clerk’s bid (₹)', ['Lowest bid', 'Clerk’s bid'], [
            row(j.metal, metal, metal),
            row(j.stock, again, old),
            row('Skilled team', busy * hour, team * wage),
            row('Helpers', help * pay, help * pay),
            row('Variable overhead', (team + help) * over, (team + help) * over),
            row('Fixed overhead', 0, (team + help) * share),
            row('Machine', buy - sell, buy),
            row('Cost', low, full),
            row(`Added ${add}%`, 0, clerk - full),
            row('**Bid**', low, clerk),
          ]),
        ],
      },
      {
        text: `**Faults in the clerk’s bid** (three are enough)\n1. It charges all wages of the team, though they are paid in any case, and leaves out the contribution given up on ${j.usual}.\n2. It charges the whole machine, though ${inr(sell)} comes back after the job.\n3. It holds fixed overhead that does not change.\n4. It takes the stock at its old cost and not at what it costs to replace.\nThe clerk is right to leave the drawings out. That money is spent whether the bid wins or not.`,
      },
      {
        text: '**(c) Expected contribution**',
        tables: [statement('Expected contribution of four bids (₹)', ['Contribution if won', 'Chance', 'Expected'], bids.map((b, i) => [inr(b), b - low, `${pick(chance, i)}%`, pick(worth, i)]))],
      },
      {
        text: `The bid of ${inr(bid)} has the highest, **${inr(w1)}**.\n**(d) Next year**\nAll ${num(team)} hours of the team would come from usual work. Lowest bid: ${inr(low)} + ${num(idle)} × ${inr(hour)} = **${inr(next)}**.\n**Recommendation.** Bid ${inr(bid)}. ${
          bid > next
            ? `Even next year this price would leave ${inr(bid - next)}, so the firm can safely let the buyer hope for the same price again.`
            : `But next year this price would lose ${inr(next - bid)} compared with usual work. So the bid should say that it holds for this job only, as the team happens to be free. A bid above ${inr(next)} would be safe for both years, but on the chances above it is likely to have a lower expected contribution now.`
        }\nThe chances are judgements from earlier bids. If this buyer or the rivals are new, they may be far off. And one bid either wins or loses: the expected figure is an average over many.`,
      },
    ],
    guide: [
      step(1, `Skilled team at ${inr(busy * hour)}: only the hours taken from usual work, with wages and contribution`),
      step(1, 'Stock at replacement cost, and the machine at its fall in value'),
      step(1, `Lowest bid of ${inr(low)}`),
      step(1, `Clerk’s bid of ${inr(clerk)}, with three faults`),
      step(1, `Expected contribution of the four bids, the highest being ${inr(w1)}`),
      step(1, `Lowest bid of ${inr(next)} for next year`),
      step(1, 'Recommends a bid with next year’s price and the weakness of the chances in view'),
    ],
    watch: [
      'The team is paid in any case. For hours taken from usual work, the firm loses the contribution and still pays the wage.',
      'Take off the lowest bid before you multiply by the chance. If the bid is lost, its costs do not arise.',
      'The price of this year may become the price of next year. Look at both.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [metal, again, team, wage, idle, lost] = [q(/be bought for ₹ ([\d,]+)/), q(/cost ₹ ([\d,]+) to replace/), q(/- ([\d,]+) hours of the skilled/), q(/team, paid ₹ ([\d,]+)/), q(/has ([\d,]+) idle/), q(/contribute ₹ ([\d,]+)/)];
  const [help, pay, over, share, buy, sell, old, add] = [q(/- ([\d,]+) hours of helpers/), q(/job at ₹ ([\d,]+)/), q(/overhead of ₹ ([\d,]+)/), q(/charged at ₹ ([\d,]+)/), q(/machine for ₹ ([\d,]+)/), q(/sold for ₹ ([\d,]+)/), q(/once bought for ₹ ([\d,]+)/), q(/plus (\d+)%/)];
  // Money of the firm with the job (at a bid of nothing) against its money without it.
  const usual = (h: number) => h * (lost + wage);
  const without = (spare: number) => usual(team - spare) - team * wage;
  const withJob = -metal - again - team * wage - help * pay - (team + help) * over - buy + sell;
  const low = without(idle) - withJob;
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (x: string | undefined) => Number((x ?? '').replace(/[₹,%\s]/g, ''));
  return agrees(s, {
    team: usual(team - idle),
    low,
    clerk: ((metal + old + team * wage + help * pay + (team + help) * (over + share) + buy) * (100 + add)) / 100,
    worth: Math.max(...rows.map((r) => ((n(r[0]) - low) * n(r[1])) / 100)),
    next: without(0) - withJob,
  });
}

export const bidUnit = wholeQuestion(unitsFor('K12')(4, 'A bid for a contract, and the price of next year', 'Lowest bid with a team kept in any case, faults in a full-cost bid, expected contribution, and advice for two years', { build, verify }));
