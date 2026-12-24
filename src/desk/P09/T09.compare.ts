/** T09.d3: theory. Two types of process told apart on four points, then three points on the design of a process. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Type {
  name: string;
  kinds: string;
  tools: string;
  flow: string;
  cost: string;
}
const TYPES = {
  job: { name: 'Job shop', kinds: 'very many kinds, a few pieces of each, made to order', tools: 'general machines and skilled people who can do many jobs', flow: 'each order takes its own path and often waits, so much half-finished work lies about', cost: 'the fixed cost is low, but the cost of a unit is high' },
  batch: { name: 'Batch process', kinds: 'several kinds, each made in lots of middle size', tools: 'equipment that is set up anew for each lot, and people who know the settings', flow: 'a lot moves from step to step as a whole, and stock lies between the steps', cost: 'both are in the middle. Each change costs time, which a larger lot spreads over more units' },
  line: { name: 'Assembly line', kinds: 'very many like units, with few variants', tools: 'special stations in a fixed order, and short training for each task', flow: 'units pass one station after another, with little half-finished work', cost: 'the fixed cost is high and the cost of a unit is low. One station that stops holds up all others' },
  stream: { name: 'Continuous process', kinds: 'one uniform product, measured in tonnes or litres and not in units', tools: 'a very costly plant built for this product, watched by a few trained people', flow: 'the material runs through day and night without a stop', cost: 'the fixed cost is the highest and the cost of a tonne the lowest, as long as the plant is well used' },
  project: { name: 'Project', kinds: 'one large task, done once for one customer', tools: 'people and machines are brought together for this task and leave when it is over', flow: 'the work often stays at its place, and linked activities follow a plan with dates', cost: 'cost is planned and watched for this one task, and each delay is dear' },
} as const satisfies Record<string, Type>;

const PAIRS = [
  { a: 'job', b: 'batch', firm: 'Rekha Tools' },
  { a: 'batch', b: 'line', firm: 'Amrit Foods' },
  { a: 'line', b: 'stream', firm: 'Vayu Industries' },
  { a: 'job', b: 'line', firm: 'Chetak Motors' },
  { a: 'job', b: 'project', firm: 'Setubandh Works' },
] as const;
const lower = (s: string) => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
const withArticle = (s: string) => `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${lower(s)}`;
const opening = (p: (typeof PAIRS)[number]) => `At ${p.firm}, two trainees mix up ${withArticle(TYPES[p.a].name)} and ${withArticle(TYPES[p.b].name)}.`;

const compare = (a: Type, b: Type): Part => {
  const both = (k: Exclude<keyof Type, 'name'>) => `${a.name}: ${a[k]}. ${b.name}: ${b[k]}.`;
  return {
    ask: '(a) Tell the two types of process apart on four points: kinds and volume, equipment and people, flow of the work, and cost. (4 marks)',
    title: `(a) ${a.name} and ${lower(b.name)}`,
    points: [`**Kinds and volume.** ${both('kinds')}`, `**Equipment and people.** ${both('tools')}`, `**Flow.** ${both('flow')}`, `**Cost.** ${both('cost')}`],
    guide: ['Kinds and volume of both types', 'Equipment and people of both types', 'Flow of the work in both types', 'Fixed cost and cost of a unit, or the control of cost, in both types'],
  };
};

const ENDS: Record<'questions' | 'growth' | 'machines', () => Part> = {
  questions: () => ({
    ask: '(b) A process for a new product has to be designed. Name three questions that must be settled first, and say why each of them matters. (3 marks)',
    title: '(b) Three questions first',
    points: [
      '**How many kinds, and how many units?** Many kinds need flexible equipment. A large, steady volume can carry the fixed cost of special equipment.',
      '**What do people do, and what do machines do?** Machines work evenly and fast, but cost money when they stand still. People can adapt to changes.',
      '**What is made, and what is bought?** Each step that is bought saves equipment, but makes the firm depend on others for quality and dates. Another good question is how much the buyer takes part in the process.',
    ],
    guide: ['Variety and volume, with the reason', 'Degree of automation, with the reason', 'Make or buy, or the part of the buyer, with the reason'],
  }),
  growth: () => ({
    ask: '(b) A product is sold in small numbers at first and in very large numbers later. How should its process change, and what has to be watched? Give three points. (3 marks)',
    title: '(b) The process grows with the product',
    points: [
      '**At first, stay flexible.** The design still changes and sales are uncertain. Small lots on general machines keep the possible loss low.',
      '**Later, move towards a line.** With a large and steady volume, the saving on each unit pays for special equipment and a product layout.',
      '**Watch the time of the change.** If it comes too early, the plant stands half empty. If it comes too late, rivals sell at a lower price. The volume at which both processes cost the same helps to choose.',
    ],
    guide: ['Flexible process with low fixed cost at the start', 'Special equipment for a large, steady volume', 'The right time for the change, with a reason'],
  }),
  machines: () => ({
    ask: '(b) The head wants to replace hand work by automatic machines. Give one gain, and two things to be checked before. (3 marks)',
    title: '(b) Hand work or automatic machines',
    points: [
      '**A gain.** Machines work at an even speed and quality, also in heat, dust or at night. The cost of each unit falls.',
      '**Check the volume.** The fixed cost remains even if demand falls. The expected volume should lie well above the one at which both ways cost the same.',
      '**Check the future of the product.** A special machine is worth little if the product changes soon. People, upkeep and spare parts have to be ready too.',
    ],
    guide: ['One gain, such as even quality or a lower cost of a unit', 'Volume against the higher fixed cost', 'Changes of the product, or people and upkeep'],
  }),
};

function build(rng: Rng): DeskSheet {
  const p = rng.pick(PAIRS);
  const a = compare(TYPES[p.a], TYPES[p.b]);
  const b = ENDS[rng.pick(['questions', 'growth', 'machines'] as const)]();
  return {
    prompt: { text: `${opening(p)}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Speak about both types in each point of (a).'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'A difference has two sides. A point that describes one type only earns half.',
      'Kinds and volume move against each other: many kinds, few units of each.',
      'Low fixed cost goes with a high cost of a unit, and the other way round.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const p = PAIRS.find((x) => s.prompt.text.startsWith(opening(x)));
  if (!p || !sevenPoints(s)) return false;
  const lines = (s.answer[0]?.text ?? '').split('\n').slice(1);
  // Each point speaks of both types.
  return lines.length === 4 && lines.every((l) => l.includes(`${TYPES[p.a].name}: `) && l.includes(`${TYPES[p.b].name}: `));
};

export const compareUnit = unitsFor('T09')(3, 'Theory: two types of process told apart', 'Two types compared on volume, equipment, flow and cost, then three points on designing a process', { build, verify });
