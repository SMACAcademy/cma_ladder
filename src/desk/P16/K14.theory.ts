/** K14.d5: a case without calculations. Faults in a group's transfer pricing policy, and a better one. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  story: string;
  /** Four faults: heading, then the fact and its effect. */
  faults: readonly (readonly [string, string])[];
  /** Three features of a better policy. */
  policy: readonly (readonly [string, string])[];
  /** Words of the story that the answer must use. */
  facts: readonly string[];
  watch: string;
}

const CASES: Case[] = [
  {
    firm: 'Kesar Dairy Foods',
    story: 'The powder plant dries milk for the ice cream division. Its dryers stand idle for a third of the time. It charges the actual cost of the month plus 8%, and the ice cream division hears the figure only after the month has ended. The ice cream division may not buy powder outside. Over two years the cost of powder has gone up faster than prices outside. Both managers earn a bonus on the profit of their divisions. Last month the ice cream division turned down a large order from a hotel chain, as the powder “cost too much”.',
    faults: [
      ['Waste is rewarded.', 'The charge is actual cost plus 8%, so the more the powder plant spends, the more it earns. Its cost has gone up faster than prices outside.'],
      ['The wrong signal for quantity.', 'With idle dryers, more powder costs the company only marginal cost. The ice cream division saw full cost plus 8% and turned down the hotel order, which may have been worth taking.'],
      ['The price comes too late.', 'The figure is known only after the month has ended, so the ice cream division has to quote to customers without knowing its cost.'],
      ['No check from outside.', 'The ice cream division may not buy powder outside. The powder plant has no rival to fear, and the bonus of one manager depends on what the other spends.'],
    ],
    policy: [
      ['Two-part charge.', 'Charge standard marginal cost for each kg, as the dryers have idle time, and a yearly fee for the capacity kept ready. The ice cream division then sees what more powder really costs.'],
      ['Standard cost, set before the year.', 'Any excess stays with the powder plant, which can do something about it. The ice cream division knows its cost when it quotes.'],
      ['Freedom to compare.', 'Let the ice cream division ask for outside offers, with the powder plant given the chance to match them. Review the price each year, and sooner if the dryers fill up.'],
    ],
    facts: ['dryers', '8%', 'hotel order', 'bonus'],
    watch: 'The hotel order **may** have paid. The case gives no price, so do not say that it surely would have.',
  },
  {
    firm: 'Malwa Tiles and Glazes',
    story: 'The glaze division works at full capacity and has a waiting list of outside buyers, who pay a price that is printed in the trade papers. Two years ago the head office ordered it to supply the tiles division at marginal cost. The glaze division is judged on profit, and its profit has halved. It now sends the tiles division its slowest deliveries. The tiles division throws away more glaze than before. It has just won a hospital contract at a very low price, and calls this “the reward of cheap glaze”.',
    faults: [
      ['The price leaves out what is given up.', 'The glaze division is full and has a waiting list. Each kg sent inside costs the company an outside sale, and marginal cost does not show that.'],
      ['Work is taken that may lose money.', 'The hospital contract was priced on cheap glaze. If the glaze is valued at what outsiders would pay, the contract may leave the company worse off.'],
      ['Waste looks cheap.', 'The tiles division throws away more glaze, for each kg seems to cost it only the marginal cost.'],
      ['The seller is judged on what it does not control.', 'Its profit has halved because of an order from above. Slow deliveries show that its manager has stopped caring about the inside customer.'],
    ],
    policy: [
      ['Market price on like terms.', 'The trade papers print a price, so there is a real market. Take off the selling cost that a transfer saves. The tiles division then takes glaze only when its tiles are worth more.'],
      ['Freedom on both sides.', 'Let the glaze division sell to whoever pays best, and the tiles division buy where it likes. The head office should step in only if talks fail.'],
      ['Agreed service, and a review.', 'Write down delivery times for inside orders. Look at the price again if the waiting list goes, for with idle capacity a lower price would be right.'],
    ],
    facts: ['waiting list', 'hospital contract', 'halved', 'trade papers'],
    watch: 'Marginal cost is not always wrong. Say that it fails **here** because the division is full.',
  },
  {
    firm: 'Sahyadri Buses',
    story: 'The body shop builds bodies for the bus division, and has some idle capacity. The company uses dual prices. The body shop is credited with a market price from a list that is two years old, and the bus division is charged marginal cost. Both divisions have reported record profits, and both managers were paid a large bonus. Yet the profit of the company has not moved. The cost of the body shop has crept up, and the bus division keeps three months’ stock of bodies in its yard.',
    faults: [
      ['Profit is counted twice.', 'The body shop is credited with more than the bus division is charged. The gap is in both reports and in nobody’s bank, which is why the profit of the company has not moved.'],
      ['Bonuses are paid on profit that is not there.', 'Both managers were paid on record profits. The bonus was real money, while a part of the profit was only an entry in the books.'],
      ['Cost control is slack.', 'The cost of the body shop has crept up. A generous credit hides this, so nobody asks why.'],
      ['Bodies seem cheap to hold.', 'The bus division pays only marginal cost and keeps three months’ stock. The company bears the money tied up and the risk of damage in the yard.'],
    ],
    policy: [
      ['One price for each unit, with a fee.', 'Charge standard marginal cost for a body, for the shop has idle capacity, and a yearly fee for keeping it ready. The profits of the two divisions then add up to that of the company.'],
      ['If dual prices are kept, mend them.', 'The price list is two years old. Bring it up to date every year, and take the gap out before any bonus is worked out.'],
      ['Charge for stock and watch cost.', 'Make the bus division bear a capital charge on the bodies it holds. Report the actual cost of the body shop against its standard each month.'],
    ],
    facts: ['two years old', 'three months’ stock', 'crept up', 'bonus'],
    watch: 'Dual prices are meant to give a gap. The fault lies in how it was used, not in an error of the accountant.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  return {
    prompt: {
      text: `${x.firm} is run in divisions. ${x.story}\n\n(a) Point out four faults in the present way of pricing transfers. For each, name the fact in the case that shows it, and its effect. (4 marks)\n(b) Recommend a better policy for this company, in three points with reasons. (3 marks)`,
    },
    conventions: ['Give each point two or three sentences. The case has no cost figures, so no calculation is expected. Another sound point, tied to a fact of the case, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Faults of the present policy**', ...x.faults.map(([h, t], i) => `${i + 1}. **${h}** ${t}`)].join('\n') },
      { text: ['**(b) A better policy**', ...x.policy.map(([h, t], i) => `${i + 1}. **${h}** ${t}`)].join('\n') },
    ],
    guide: [...x.faults.map(([h]) => step(1, `Part (a): ${h} The fact and its effect are both named`)), ...x.policy.map(([h]) => step(1, `Part (b): ${h} A reason is given`))],
    watch: ['Tie every point to a fact of the case. A list of methods from memory earns little.', 'The policy in part (b) should mend the faults named in part (a).', x.watch],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.firm} is run`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.facts.every((w) => text.includes(w));
}

export const theoryUnit = unitsFor('K14')(5, 'Case: what is wrong with this pricing policy?', 'Four faults, each shown by a fact of the case, and a better policy in three points', { build, verify });
