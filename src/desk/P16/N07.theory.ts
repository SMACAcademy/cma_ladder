/** N07.d5: theory. What the model of a zero-sum game assumes, and where a given case departs from it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { guidePart, listPart, sevenPoints, type Part } from './N07.kit';

interface Scene {
  firm: string;
  rival: string;
  story: string;
  /** Four facts of the case that fit the assumptions. */
  fit: [players: string, choices: string, table: string, time: string];
  /** Three facts that do not fit: figures, a third side, both sides hurt. */
  miss: [guess: string, third: string, both: string];
}
const SCENES: Scene[] = [
  {
    firm: 'Uttarayan Scooters', rival: 'Dhruvtara Scooters',
    story: 'Uttarayan Scooters and Dhruvtara Scooters sell most of the scooters in one state. Each has three plans for the festival season: a price cut, cheap loans or a longer guarantee. Both announce their plans on the first day of the season. A team of Uttarayan has drawn up a table of the market share that it would win or lose. Some cells rest on last year’s sales, others on guesses. In the south of the state a maker of electric scooters has opened its first showrooms. Last year both old firms cut prices, sold no more scooters than before, and made a loss.',
    fit: ['Two firms sell most of the scooters, and each wants a larger share', 'each has three plans for the season', 'the table shows the share won or lost for each pair of plans', 'both announce their plans on the first day'],
    miss: ['some cells of the table are guesses', 'a maker of electric scooters has opened showrooms', 'last year both cut prices, sold no more and made a loss'],
  },
  {
    firm: 'Manthan Dairy', rival: 'Surabhi Dairy',
    story: 'Manthan Dairy and Surabhi Dairy buy milk in the same villages. Each may pay a higher price, collect twice a day, or give farmers cheap feed. The plans for the winter are fixed in the same week of October. An analyst of Manthan has written down how many litres would move from one dairy to the other for each pair of plans. The figures for cheap feed are guesses, as nobody has tried it. A sweet maker has begun to buy milk directly from the farmers. Two winters ago both dairies raised the price again and again, and both ended with a loss.',
    fit: ['Two dairies buy in the same villages, and each wants more of the milk', 'each has three plans for the winter', 'the analyst has the litres that would move for each pair of plans', 'the plans are fixed in the same week of October'],
    miss: ['the figures for cheap feed are guesses', 'a sweet maker now buys directly from the farmers', 'two winters ago both raised the price and both made a loss'],
  },
  {
    firm: 'Vayuveg Cargo', rival: 'Airavat Cargo',
    story: 'Vayuveg Cargo and Airavat Cargo carry goods between two ports. Each can offer lower rates, faster ships or free storage. Offers for the year go out on the same day in March. The planning cell of Vayuveg has estimated the tons that customers would shift for each pair of offers. It does not know how fast the new ships of Airavat really are. From next year a railway line will join the two ports. In the last rate war both firms lost money, and the goods to be carried did not increase.',
    fit: ['Two firms carry the goods between the ports, and each wants more of them', 'each has three offers', 'the planning cell has the tons that would shift for each pair of offers', 'offers go out on the same day in March'],
    miss: ['nobody at Vayuveg knows how fast the new ships of Airavat are', 'a railway line will join the two ports next year', 'both lost money in the last rate war'],
  },
  {
    firm: 'Lekhani Pens', rival: 'Akshar Pens',
    story: 'Lekhani Pens and Akshar Pens supply nearly all the schools of a district. Each can offer a lower price, a free notebook or a longer time to pay. Both must hand in their offers by the same hour. The sales office of Lekhani has a table of the schools that would change sides for each pair of offers. For the free notebook it has asked only four schools. A mail-order house has started to send its price list to the head teachers. The year before last both firms halved their prices, and neither covered its cost.',
    fit: ['Two firms supply nearly all the schools, and each wants more of them', 'each has three offers', 'the sales office has the schools that would change sides for each pair of offers', 'offers are due by the same hour'],
    miss: ['for the free notebook only four schools were asked', 'a mail-order house now writes to the head teachers', 'the year before last both halved their prices and neither covered its cost'],
  },
];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const assumed = (x: Scene): Part => ({
  ask: '(a) Name four things that the model of a two-person zero-sum game takes for granted. Show for each which fact of the case fits. (4 marks)',
  title: '(a) What the model takes for granted',
  points: [
    `**Two players with opposite aims.** What one gains, the other loses, and each thinks clearly about its own gain. ${x.fit[0]}.`,
    `**A limited number of choices.** All choices of both sides are known beforehand. Here ${x.fit[1]}.`,
    `**Known pay-offs.** There is a result for each pair of choices, and both sides know the table. Here ${x.fit[2]}.`,
    `**Choices at the same time, without talks.** Neither side sees the move of the other before its own. Here ${x.fit[3]}.`,
  ],
  guide: ['Two players with opposite aims, with the fact', 'Limited and known choices, with the fact', 'Known pay-offs for each pair, with the fact', 'Choices at the same time and without talks, with the fact'],
});
const missing = (x: Scene): Part => ({
  ask: `(b) Name three facts of the case that make the solution less safe for ${x.firm}, and say what each does to it. (3 marks)`,
  title: '(b) Where the case does not fit',
  points: [
    `**Uncertain pay-offs.** ${cap(x.miss[0])}. A saddle point is only as good as the figures in its row and its column. The firm should try other figures there and see whether the best plan changes.`,
    `**A further player.** ${cap(x.miss[1])}. What one of the two old rivals loses may now go to a third side. Gains and losses no longer balance, and the table must be drawn up anew.`,
    `**Not zero-sum in profit.** ${cap(x.miss[2])}. A table of volume or share hides this. ${x.firm} should also work out the profit for each pair, and not fight for volume at any price.`,
  ],
  guide: ['Uncertain figures, and a test of the best plan with other figures', 'A third side, so that gains and losses do not balance', 'Both sides can lose, so profit must be looked at too'],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [assumed(x), missing(x)];
  return {
    prompt: { text: `${x.story}\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two or three sentences. No calculation is needed.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Each point needs a fact of the case. A bare list of assumptions earns half at the most.',
      'Do not write that game theory is useless. Say what must be checked before the result is used.',
      'Keep the two parts apart: first what fits, then what does not.',
    ],
  };
}
const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} and ${v.rival}`));
  const answer = s.answer.map((p) => p.text).join('\n').toLowerCase();
  return x !== undefined && sevenPoints(s) && [...x.fit, ...x.miss].every((t) => answer.includes(t.toLowerCase()));
};
export const theoryUnit = unitsFor('N07')(5, 'Theory: does the model fit the case?', 'Four assumptions and three weak points of a game, each with a fact of the case', { build, verify });
