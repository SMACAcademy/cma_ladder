/** T08.d3: theory. What has to be weighed in the design of a given product, then three points on development and its partners. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Plan {
  firm: string;
  text: string;
  needs: string;
  balance: string;
  making: string;
  range: string;
}
const PLANS: Plan[] = [
  { firm: 'Agni Stoves', text: 'It sells steel stoves with two burners. Now it plans a small stove with one burner for people who live alone.', needs: 'Buyers ask for a small size and a low price. They do not say, but show, that they want to wipe the stove clean in a minute', balance: 'A glass top looks better but costs more and may crack. A steel top with round corners does the work for less', making: 'The presses can shape small steel tops at once. For glass, the firm has neither tools nor trained people', range: 'Some buyers will take the small stove instead of the one with two burners. A box that shows the size helps on a crowded shelf' },
  { firm: 'Safar Bags', text: 'It makes school bags of cloth. Now it plans a bag on wheels for children who carry many books.', needs: 'Parents ask for a bag that spares the back. Nobody mentions stairs, but on stairs the bag has to be carried all the same', balance: 'Large wheels run well but add weight and cost. Small ones are cheap but get stuck on bad roads', making: 'The sewing room can do all the cloth work. Frame and wheels have to be bought, and somebody must learn to fit them', range: 'The new bag may take buyers from the dearest cloth bag. In the shop it should stand ready to be pulled along' },
  { firm: 'Madhur Mixers', text: 'It is known for strong but noisy mixers. Now it plans a quiet mixer for flats.', needs: 'Buyers ask for less noise. They also expect, without saying so, that the jars of their old mixer still fit', balance: 'A thick cover makes the mixer quiet but large and hot. A better motor costs more and needs less cover', making: 'The new cover needs a mould, and the works has to learn how to test noise', range: 'Beside the quiet mixer, the old one may look out of date. The pack should let buyers compare the noise of the two' },
  { firm: 'Kilkari Toys', text: 'It makes wooden trains. Now it plans building blocks for children of three.', needs: 'Parents ask for blocks from which a child learns. They take for granted that no part can be swallowed and no paint comes off', balance: 'Many shapes make play richer but raise the cost of cutting. Six shapes in several sizes are a fair middle', making: 'The saws and the paint shop can be used. But the edges must be rounded, which is still done by hand', range: 'Blocks that fit the rails of the old trains help both products. A box in which the blocks are kept serves as pack as well' },
  { firm: 'Ujala Lamps', text: 'It sells table lamps in towns. Now it plans a solar lamp for villages without steady power.', needs: 'People ask for bright light. They also need a lamp that lasts through an evening of study and can stand dust and falls', balance: 'A larger battery gives more hours but makes the lamp heavy and dear. A second, weaker light saves power', making: 'The firm can mould and fit the case. Panels and batteries have to come from makers that it does not know yet', range: 'The lamp hardly touches the sales in towns. Its pack has to explain with pictures how the lamp is charged' },
];

const weigh = (x: Plan): Part => ({
  ask: '(a) Which four things should be weighed in the design of this product? Apply each of them to the case. (4 marks)',
  title: '(a) Four things to weigh',
  points: [
    `**Needs, said and unsaid.** ${x.needs}.`,
    `**Function, form and cost.** ${x.balance}.`,
    `**Machines, materials and people.** ${x.making}.`,
    `**Other products and the pack.** ${x.range}.`,
  ],
  guide: ['Needs of the buyers, also those that nobody names', 'Function, form and cost in balance, with an example', 'What the works can make, and what has to be bought or learnt', 'Effect on the products that the firm has, or pack and presentation'],
});

const ENDS: Record<'steps' | 'effects' | 'early', () => Part> = {
  steps: () => ({
    ask: '(b) Describe three steps between the first ideas and the launch, in the right order. (3 marks)',
    title: '(b) From ideas to the launch',
    points: [
      '**Screening.** Many ideas are compared by market, cost and fit with the firm. Weak ones are dropped while they have cost little.',
      '**Specification.** Wishes become requirements that can be measured, with materials, sizes and limits. Cost is worked out before the drawing is final.',
      '**Prototype and test.** Models are built and tried by users and in the works. Faults go back to the drawing, and only then follows the launch.',
    ],
    guide: ['Screening of ideas, with a reason', 'Specification: requirements that can be measured', 'Prototype and test, with changes before the launch'],
  }),
  effects: () => ({
    ask: '(b) Show how the design of a product decides much of what purchasing, production and service do later. Give one point for each. (3 marks)',
    title: '(b) What the drawing settles for others',
    points: [
      '**Purchasing.** Materials and parts follow from the drawing. Standard parts can be bought from many makers at a good price, and special ones cannot.',
      '**Production.** Shape and number of parts decide which processes, machines and layout are needed, and how long the work takes.',
      '**Service.** A product that opens with one screw is quickly repaired. If parts are glued, a small fault means a new product.',
    ],
    guide: ['Purchasing: materials and parts follow from the design', 'Production: processes, machines, time or layout follow from the design', 'Service: repair and spare parts follow from the design'],
  }),
  early: () => ({
    ask: '(b) Why should production, purchasing and sales work with the designers from the start? Give three points. (3 marks)',
    title: '(b) Together from the start',
    points: [
      '**Changes are cheap on paper.** Later, tools have been made and materials ordered, and each change costs much more.',
      '**Trouble is seen early.** Production knows what the machines cannot do, purchasing knows which parts are scarce, and sales knows what buyers dislike.',
      '**Time is saved.** Tools, suppliers and the launch can be prepared while the design is being finished. So the product reaches the market before those of rivals.',
    ],
    guide: ['Changes cost little at an early stage', 'Knowledge of the other departments shows trouble early', 'Work side by side shortens the time to market'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(PLANS);
  const a = weigh(x);
  const b = ENDS[rng.pick(['steps', 'effects', 'early'] as const)]();
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other points that fit the case, such as safety, repair or time to market, earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Apply each point to the product of the case. A bare list earns little.',
      'Do not write about advertising. The question is about the design.',
      'Think of needs that people take for granted, such as safety.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = PLANS.find((v) => s.prompt.text.startsWith(`Read this about ${v.firm}. ${v.text}`));
  return x !== undefined && sevenPoints(s) && s.answer[0]?.text.includes(x.needs) === true;
};

export const factorsUnit = unitsFor('T08')(3, 'Theory: what a design has to weigh', 'Needs, balance, making and the other products for a planned product, then three points on development', { build, verify });
