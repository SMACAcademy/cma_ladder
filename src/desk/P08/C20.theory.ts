/** C20.d5: theory. Joint products against by-products, ways of sharing joint cost, and what the shares are for. */
import type { Rng } from '@/generators/rng';
import { pickPlant, pickProcess } from '@/generators/C/C20.shared';
import type { DeskSheet } from '../types';
import { unitOf } from './C20.shared';
import { step } from './kit';

interface Method {
  name: string;
  point: string;
  guide: string;
}

const METHODS: Method[] = [
  { name: 'physical quantity', point: '**Physical quantity.** Each product bears cost in the ratio of its weight, volume or number. It is simple and needs no prices. But it takes no notice of value, so a cheap and heavy product may show a loss. It also needs one common unit for all the products.', guide: 'Physical quantity: shared on weight, volume or number; simple, but blind to value' },
  { name: 'sales value at split-off', point: '**Sales value at split-off.** The base is what each product would fetch as it leaves the common process. A product that can earn more bears more, and the margins come out alike where there is no later cost. It can be used only if there is a market price at that point.', guide: 'Sales value at split-off: shared by ability to earn; needs a market price at that point' },
  { name: 'net realisable value', point: '**Net realisable value.** The base is the final sales value less further processing and selling costs. It helps where a product cannot be sold at split-off. It rests on estimates of later costs and prices, so it changes when they do.', guide: 'Net realisable value: final sales less later costs; useful without a price at split-off, but rests on estimates' },
  { name: 'points for each unit', point: '**Points for each unit.** Each unit gets points for its size, the care it needs or the time it takes, and cost is shared on output × points. It can be fairer than bare quantity. But the points are a matter of judgement, and a poor choice spoils the result.', guide: 'Points: output weighted for size, care or time; fairer than quantity, but the points are judged' },
];

const CONTRASTS = [
  { point: '**Value.** Each joint product brings in a large part of the sales. A by-product brings in little beside the main product.', guide: 'Value: large for each joint product, small for a by-product' },
  { point: '**Aim.** The firm runs the process to get all the joint products. It does not run the process to get the by-product, which comes out by the way.', guide: 'Aim: the process is run for joint products, not for a by-product' },
  { point: '**Costing.** Joint cost is shared among the joint products on a suitable base. A by-product usually gets no such share. Its net realisable value is taken off the joint cost, or shown as other income.', guide: 'Costing: joint products share the joint cost; a by-product is usually credited at net realisable value' },
];

function build(rng: Rng): DeskSheet {
  const [firm, p] = [pickPlant(rng), pickProcess(rng)];
  const [a, b] = rng.shuffle(METHODS).slice(0, 2) as [Method, Method];
  return {
    prompt: {
      text: `${firm} gets ${p.joint[0]}, ${p.joint[1]} and a little ${p.by} from ${p.work}. ${p.by} brings in about 2% of the sales.\n\n(a) Give three ways in which a joint product differs from a by-product. (3 marks)\n(b) Explain these ways of sharing joint cost, with a merit and a limit of each: (i) ${a.name} and (ii) ${b.name}. (2 marks)\n(c) The production manager says: “${p.joint[1]} shows a loss after its share of the joint cost, so we should not spend more on refining it.” Explain, in two points, why this is wrong. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Joint product and by-product**', ...CONTRASTS.map((c, i) => `${i + 1}. ${c.point}`)].join('\n') },
      { text: ['**(b) Ways of sharing joint cost**', `1. ${a.point}`, `2. ${b.point}`].join('\n') },
      {
        text: [
          '**(c) The manager’s argument**',
          `1. **The joint cost is already spent.** By the time ${p.joint[1]} leaves the common process, its share of the joint cost cannot be saved. It is the same whether the product is refined or not. So the loss after that share says nothing about refining.`,
          `2. **Only the changes count.** Refining pays if it adds more to sales than it costs. Compare the price after refining with the price at split-off, and set the difference against the refining cost. Another way of sharing would even turn the loss into a profit, and nothing real would have changed.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...CONTRASTS.map((c) => step(1, `Part (a): ${c.guide}`)),
      step(1, `Part (b): ${a.guide}`),
      step(1, `Part (b): ${b.guide}`),
      step(1, 'Part (c): joint cost is spent before the choice and is the same either way'),
      step(1, 'Part (c): refine if extra sales are more than the cost of refining'),
    ],
    watch: [
      'In part (a) write about both kinds of product in every point. Two separate definitions are not a comparison.',
      'Each method in part (b) needs three things: the base, a merit and a limit.',
      'In part (c) say what the manager should compare. To say that joint cost does not matter is only half of the answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l));
  const asked = METHODS.filter((m) => s.prompt.text.includes(`) ${m.name}`));
  return (
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    asked.length === 2 &&
    asked.every((m) => points.some((l) => l.endsWith(m.point)))
  );
}

export const theoryUnit = unitOf(5, 'Theory: joint products, by-products and shared cost', 'Seven separate points in three parts, with reasons', { build, verify });
