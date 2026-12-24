/** C39.d4: theory. The general rule for the least transfer price, and what a group weighs up when a transfer crosses a border. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  maker: string;
  user: string;
  goods: string;
  /** A special form of the goods that nobody outside buys. */
  special: string;
}

const SCENES: Scene[] = [
  { firm: 'Arunodaya Tyres', maker: 'the rubber division', user: 'the tyre company', goods: 'rubber compound', special: 'a compound for racing tyres' },
  { firm: 'Mahanadi Dairy', maker: 'the milk powder division', user: 'the sweets company', goods: 'milk powder', special: 'a powder with extra fat' },
  { firm: 'Shravan Textiles', maker: 'the spinning division', user: 'the knitwear company', goods: 'cotton yarn', special: 'a yarn dyed in the firm’s own shade' },
  { firm: 'Pushkar Ceramics', maker: 'the glaze division', user: 'the tiles company', goods: 'glaze', special: 'a glaze for swimming pools' },
  { firm: 'Bhadra Cables', maker: 'the copper wire division', user: 'the cable company', goods: 'copper wire', special: 'a flat wire for lifts' },
  { firm: 'Koyna Plastics', maker: 'the granules division', user: 'the toys company', goods: 'plastic granules', special: 'granules in a colour of its own' },
];

interface Part {
  ask: string;
  points: string[];
  guide: string[];
}

const fourCases = (x: Scene): Part => ({
  ask: `What should the least transfer price cover when ${x.maker} (i) has idle capacity, (ii) can sell all it makes outside, (iii) has idle capacity for only half of an order, (iv) is asked for ${x.special}, which nobody else buys, while its hours are fully used?`,
  points: [
    `**Idle capacity.** Variable cost only. No sale of ${x.goods} is given up, and fixed cost is there in any case.`,
    `**A full plant.** Variable cost and the contribution of the outside sale that is lost. That comes to the outside price less any selling cost saved.`,
    `**Half and half.** Variable cost on all units, and the lost contribution on the half that pushes out sales. Spread over the order, half of the contribution of an outside sale is added to each unit.`,
    `**A special item.** Variable cost and what its hours earn now on other work. It has no outside price, but it still has an opportunity cost.`,
  ],
  guide: [
    'Idle capacity: variable cost only, as nothing is given up',
    'Full plant: variable cost and the contribution of a lost sale',
    'Partly idle: the lost contribution counts only for the units that push out sales',
    'Special item: the hours are valued at what they earn on other work',
  ],
});
const border = (x: Scene): Part => ({
  ask: `${x.user.charAt(0).toUpperCase()}${x.user.slice(1)} is in another country. State three things about a transfer price that matter only because the goods cross a border.`,
  points: [
    '**Tax rates.** The price decides how much profit is taxed in each country. If the rates differ, it changes the total tax of the group.',
    `**Import duty.** If duty is a percentage of the price of ${x.goods}, a higher price brings more duty. This may outweigh a saving in income tax.`,
    '**The arm’s length test.** Tax offices compare the price with what firms with no link would agree. A price outside that range may be replaced, and extra tax charged.',
  ],
  guide: ['Tax rates: the price moves profit from one rate to the other', 'Import duty rises with the price and may outweigh the tax saved', 'The arm’s length test limits the choice of price'],
});
const aims = (x: Scene): Part => ({
  ask: `${x.user.charAt(0).toUpperCase()}${x.user.slice(1)} is in another country. Apart from income tax, state four things that ${x.firm} should weigh up before it fixes the price of ${x.goods}.`,
  points: [
    `**Import duty.** It is often a percentage of the price, so a lower price for ${x.goods} means less duty.`,
    '**Exchange rates.** If the price is fixed in a currency that is losing value, the seller receives less and less. The currency of the bill matters as much as the price.',
    '**Limits on taking money out.** Some countries hold back dividends but allow payment for goods. The price is then one way in which money comes home.',
    `**The market abroad.** ${x.user.charAt(0).toUpperCase()}${x.user.slice(1)} may be new there and need cheap supplies to win customers, or a profit to show its bankers.`,
  ],
  guide: ['Import duty worked out on the price', 'Changes in exchange rates and the currency of the bill', 'Limits on sending dividends or cash out of the country', 'Support for a new company in its market'],
});
const limits = (x: Scene): Part => ({
  ask: 'State the general rule for the least transfer price. What sets the most that the buyer can pay? What should be done if the least is above the most?',
  points: [
    `**The least.** Variable cost of the ${x.goods} transferred, plus the contribution given up elsewhere because of the transfer.`,
    '**The most.** The lower of two figures: what the goods would cost from outside, with freight, and what the buyer’s final product can bear after its own variable cost.',
    `**No range.** There should be no transfer. The group earns more if ${x.maker} sells outside and ${x.user} buys outside.`,
  ],
  guide: ['Least price: variable cost plus the contribution given up', 'Most price: the lower of the outside cost and what the final product can bear', 'No transfer when the least is above the most, as the group earns more outside'],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = rng.pick([
    [fourCases, border],
    [aims, limits],
  ] as const).map((f) => f(x)) as [Part, Part];
  const numbered = (p: Part) => p.points.map((t, i) => `${i + 1}. ${t}`).join('\n');
  return {
    prompt: { text: `${x.firm} is a group. In it, ${x.maker} supplies ${x.goods} to ${x.user}. ${x.goods.charAt(0).toUpperCase()}${x.goods.slice(1)} can also be bought and sold outside.\n\n(a) ${a.ask} (4 marks)\n(b) ${b.ask} (3 marks)` },
    conventions: ['Give each point one or two sentences. No figures are needed, and no tax law of any country. Another sound point, with its reason, earns the mark as well.'],
    checkpoints: [],
    answer: [{ text: `**(a)**\n${numbered(a)}` }, { text: `**(b)**\n${numbered(b)}` }],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Give the reason with each point. A bare name earns little.',
      'Do not put fixed cost into the least price, unless a transfer makes it go up.',
      'A group cannot choose any price it likes across a border. Say what limits it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} is`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && text.includes(x.goods) && s.prompt.text.includes(x.maker);
}

export const theoryUnit = unitsFor('C39')(4, 'Theory: limits of a transfer price, at home and abroad', 'Seven separate points in two parts, tied to the group described', { build, verify });
