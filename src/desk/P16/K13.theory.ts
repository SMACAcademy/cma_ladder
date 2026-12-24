/** K13.d5: a case without calculations. Which pricing strategy suits the firm, what could go wrong, and what to do first. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

type Points = readonly (readonly [string, string])[];
interface Case {
  firm: string;
  story: string;
  /** The strategy that fits, named in the answer. */
  fits: string;
  reasons: Points;
  risks: Points;
  steps: Points;
  facts: readonly string[];
  watch: string;
}

const CASES: Case[] = [
  {
    firm: 'Meghdoot Ropeway',
    story: 'It carries visitors to a hill fort. A cabin leaves every ten minutes from six in the morning until eight at night, full or empty. One more visitor costs almost nothing. The ticket is ₹ 250 at all hours. From ten to four people queue for two hours, and many give up. Early and late cabins go up nearly empty. Four in ten visitors come with travel agents, who fix their dates months ahead. People of the town use the ropeway to go to work, and grumble about the queue.',
    fits: 'Yield management',
    reasons: [
      ['Capacity is fixed and perishes.', 'A cabin leaves every ten minutes, full or empty. A place that goes up empty can never be sold again, and no more cabins can be added at noon.'],
      ['One more visitor costs almost nothing.', 'So any ticket sold for an early or late cabin adds nearly all of its price to the result.'],
      ['Demand differs by hour and by group.', 'Agents fix dates months ahead and can be moved to other hours. Others come on the day and pay for a short queue. This gives the firm groups to work with.'],
    ],
    risks: [
      ['People of the town may feel pushed out.', 'If the price goes up at busy hours, those who ride to work pay for the visitors. A pass for them would act as a fence and keep the peace.'],
      ['Moving prices may be seen as unfair.', 'A visitor who paid more than the next person in the queue will complain. Prices for each hour should be shown openly, with a cap.'],
    ],
    steps: [
      ['Set two or three prices by the hour.', 'A lower one before nine and after five, the present or a higher one in between. This needs no program and shows soon how visitors react.'],
      ['Sell timed tickets ahead.', 'Agents and visitors book an hour. The firm sees early how full each hour will be, can offer agents a better price for quiet hours, and the queue gets shorter.'],
    ],
    facts: ['every ten minutes', 'months ahead', 'the queue', 'almost nothing'],
    watch: 'Do not simply raise the price at noon. Say how the empty early and late cabins will be filled.',
  },
  {
    firm: 'Kosi Handlooms',
    story: 'Two hundred weavers make cotton saris on hand looms. A power loom makes a like cloth at a third of the cost, and shops now offer both side by side. The firm has cut its price three times in two years and pays its weavers late. Buyers in large cities write that they love the uneven thread and the old patterns, and ask which weaver made their sari. A web shop has offered to sell the saris at twice the present price, with a card that tells their story.',
    fits: 'Product differentiation',
    reasons: [
      ['It can never be the cheapest.', 'A power loom works at a third of the cost. Each cut in price brings the firm closer to a loss, and the weavers already get their money late.'],
      ['Some buyers value what sets the saris apart.', 'City buyers love the uneven thread and the old patterns. A machine cannot give them this, so they will pay more for it.'],
      ['Owning such a sari has a value of its own.', 'Buyers ask who made it. This pride, called esteem value, is a part of what they pay for.'],
    ],
    risks: [
      ['Copies may be sold as handmade.', 'Once the price is high, others will print the old patterns on power-loom cloth. A mark that proves the origin, and the card with the weaver’s name, make this harder.'],
      ['The market is smaller.', 'Fewer people pay twice the price. If 200 weavers make more saris than these buyers want, stock will pile up.'],
    ],
    steps: [
      ['Leave the shelf next to the power loom.', 'Stop the cuts, and take up the offer of the web shop for the best patterns first. There the sari is not compared with cloth at a third of its cost.'],
      ['Pay the weavers on time, and by quality.', 'The whole strategy rests on their skill. If they leave, the firm has nothing left that sets it apart.'],
    ],
    facts: ['a third of the cost', 'uneven thread', 'web shop', 'late'],
    watch: 'A cheaper price has been tried three times. Do not propose a fourth cut.',
  },
  {
    firm: 'Saral Soaps',
    story: 'It makes one plain washing soap in a large, modern plant, and sells it in villages at the lowest price in the market. Buyers change to another soap for one rupee. The plant runs at 70% of capacity. A rival has bought the same machines. The new sales head wants eight scents, a foil wrapper and a film star, and a price as high as that of the great brands. The purchase head reports that oil, half of the cost, could be bought 6% cheaper on a yearly contract.',
    fits: 'Cost leadership',
    reasons: [
      ['Its buyers look at the price.', 'They change for one rupee. Scents and a foil wrapper would not hold them at the price of a great brand.'],
      ['Plant and product are built for low cost.', 'One plain soap in a large, modern plant means long runs and little stock. Eight scents would break the runs up.'],
      ['There is still cost to take out.', 'Oil is half of the cost and can be had 6% cheaper. And 30% of capacity stands idle, so more volume would spread fixed cost over more soap.'],
    ],
    risks: [
      ['The lead can be copied.', 'The rival has bought the same machines. The lowest cost of today will not be the lowest tomorrow unless the firm goes on finding savings.'],
      ['Buyers have no loyalty.', 'What was won by one rupee can be lost by one rupee. And a very low price can give a soap the name of being poor.'],
    ],
    steps: [
      ['Sign the oil contract.', 'It saves 6% on half of the cost. The firm can use this to hold its price when the rival attacks, or to earn more at the same price.'],
      ['Fill the idle 30%.', 'Sell in more villages, or make soap for shops under their own name. The plant is there already, so each further bar has to cover little more than oil and packing.'],
    ],
    facts: ['one rupee', 'same machines', '30%', 'half of the cost'],
    watch: 'The plan of the sales head may suit another firm. Say why it does not suit this one.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const list = (points: Points, from = 0) => points.map(([h, t], i) => `${from + i + 1}. **${h}** ${t}`);
  return {
    prompt: {
      text: `${x.firm} asks which pricing strategy it should follow. ${x.story}\n\n(a) Name the strategy that suits the firm best, and give three reasons from the case. (3 marks)\n(b) What are the two chief risks of this strategy here? (2 marks)\n(c) Which two steps should the firm take first? (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No calculation is expected. Another strategy earns marks only if the facts of the case support it.'],
    checkpoints: [],
    answer: [
      { text: [`**(a) ${x.fits}** suits the firm best.`, ...list(x.reasons)].join('\n') },
      { text: ['**(b) Risks**', ...list(x.risks, 3)].join('\n') },
      { text: ['**(c) First steps**', ...list(x.steps, 5)].join('\n') },
    ],
    guide: [
      ...x.reasons.map(([h]) => step(1, `Part (a), ${x.fits.toLowerCase()}: ${h} A fact of the case is named`)),
      ...x.risks.map(([h]) => step(1, `Part (b): ${h} Its effect on this firm is shown`)),
      ...x.steps.map(([h]) => step(1, `Part (c): ${h} It is tied to a reason or a risk`)),
    ],
    watch: ['Name one strategy. A mixture of all of them is not an answer.', 'A risk copied from a list earns little. Show how it would hit this firm.', x.watch],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.firm} asks`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && text.includes(x.fits) && points.length === 7 && points.every((p, i) => p.startsWith(`${i + 1}. `)) && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.facts.every((w) => text.toLowerCase().includes(w));
}

export const theoryUnit = unitsFor('K13')(5, 'Case: which pricing strategy?', 'The strategy that suits a firm, with three reasons, two risks and two first steps', { build, verify });
