/** T09.d1: theory. The type of process that fits a given firm, and one further question on making to order, focus or make and buy. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Case {
  firm: string;
  text: string;
  type: string;
  because: string;
  machines: string;
  flow: string;
  cost: string;
}
const CASES: Case[] = [
  { firm: 'Gopi Repairs', text: 'It repairs pumps and motors of all makes, some 40 a week. No two faults are the same.', type: 'a job shop', because: 'variety is very high and each order is a single piece', machines: 'general machines and hand tools, used by skilled people who can judge a fault', flow: 'Each motor takes its own path between test bench, winding and paint, and may wait before each of them', cost: 'Fixed cost is low, but the cost of a unit is high. Good order papers and a clear order of work keep the waiting short' },
  { firm: 'Swad Biscuits', text: 'It bakes 14 kinds of biscuits. Of each kind, some tonnes are sold a month, and all share two ovens.', type: 'a batch process', because: 'there are several kinds in middle quantities on the same equipment', machines: 'mixers and ovens that can be reset for each kind, with people who know the settings', flow: 'One lot follows another. Between two lots, the equipment is cleaned and set up again', cost: 'The cost of a unit lies between job shop and line. Large lots save changes but raise stock, so the size of the lot has to be chosen with care' },
  { firm: 'Tara Scooters', text: 'It sells one scooter in four colours, 900 a day, and demand is steady.', type: 'a repetitive process (assembly line)', because: 'many like units are made, and variants differ only a little', machines: 'special tools at fixed stations, with short training for each task', flow: 'Each scooter passes the same stations in the same order, with little stock in between', cost: 'Fixed cost is high and the cost of a unit is low. A missing part or a broken station stops the whole line' },
  { firm: 'Himadri Cement', text: 'It makes one grade of cement, 6,000 tonnes a day, for builders in five states.', type: 'a continuous process', because: 'one uniform product is made in a very large volume', machines: 'a costly plant that is built for this product, watched by a few trained people', flow: 'The material runs through the plant day and night without a stop', cost: 'Fixed cost is very high and the cost of a unit very low, as long as the plant is well used. Each stop is dear, so upkeep is planned with care' },
  { firm: 'Sagar Docks', text: 'It has the order for one ferry of 90 metres, to be handed over in 26 months.', type: 'a project', because: 'a single, very large product is made once and to a date', machines: 'cranes, welding sets and specialists who come when their part of the work begins', flow: 'The ferry stays in the dock. People, tools and parts come to it', cost: 'Cost is planned for this one order. Activities depend on each other, so a network plan and a check of cost and dates are needed' },
];

const typePart = (x: Case): Part => ({
  ask: '(a) Which type of process suits this firm? Explain your choice, the equipment and people it needs, the flow of the work, and its cost. (4 marks)',
  title: '(a) The process that fits',
  points: [
    `**Type.** The firm needs ${x.type}, because ${x.because}.`,
    `**Equipment and people.** It needs ${x.machines}.`,
    `**Flow.** ${x.flow}.`,
    `**Cost and care.** ${x.cost}.`,
  ],
  guide: ['The right type, with variety and volume as reasons', 'Equipment and people that belong to this type', 'How the work flows', 'Cost of this type, and what the firm has to watch'],
});

const ENDS: Record<'order' | 'focus' | 'buy', () => Part> = {
  order: () => ({
    ask: '(b) Explain “make to stock”, “assemble to order” and “engineer to order”, each with an example and with its effect on the wait of the buyer. (3 marks)',
    title: '(b) When does the work begin?',
    points: [
      '**Make to stock.** Goods are finished by forecast before anybody orders them, like soap. The buyer does not wait, but the firm may be left with unsold goods.',
      '**Assemble to order.** Parts lie ready and are joined after the order, like a computer of the buyer’s choice. The wait is short, and there is still a choice.',
      '**Engineer to order.** Even the design begins with the order, like a bridge. The buyer gets exactly what is needed, but waits longest.',
    ],
    guide: ['Make to stock with example and wait', 'Assemble to order with example and wait', 'Engineer to order with example and wait'],
  }),
  focus: () => ({
    ask: '(b) Explain process focus, product focus and repetitive focus of a plant, each with an example. (3 marks)',
    title: '(b) The focus of a plant',
    points: [
      '**Process focus.** Machines or skills of one kind stand together, as in the departments of a hospital. Many different orders are possible, but they wait between departments.',
      '**Product focus.** The plant is built around one product in large volume, as in a paper mill. The cost of a unit is low, but the plant can make nothing else.',
      '**Repetitive focus.** Ready modules are joined on a line, as with scooters. This gives variants at a low cost, within the limits of the modules.',
    ],
    guide: ['Process focus with an example', 'Product focus with an example', 'Repetitive focus with an example'],
  }),
  buy: () => ({
    ask: '(b) A supplier offers to take over one step of the work at a price below the firm’s own cost. Name three points to be looked at before the firm decides to buy. (3 marks)',
    title: '(b) Make or buy',
    points: [
      '**Which costs really change?** Rent and salaries that go on in any case are not saved by buying. Only costs that fall away count.',
      '**Quality and delivery.** Can the supplier keep the measures and the dates, also when demand rises? If this step is late, all later work may stop.',
      '**What becomes of the own capacity and knowledge?** Free machines are worth something only if there is other work for them. And a skill that is given up is hard to win back. Secrets of the firm would be another good point.',
    ],
    guide: ['Only costs that change count', 'Quality and safe delivery of the supplier', 'Use of the free capacity, own knowledge or secrets'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const a = typePart(x);
  const b = ENDS[rng.pick(['order', 'focus', 'buy'] as const)]();
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other examples and points that fit earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Give variety and volume as the reason for the type.',
      'A continuous process has no single units. A line has.',
      'A job shop goes on from order to order. A project ends.',
    ],
  };
}

export const theoryUnit = unitsFor('T09')(1, 'Theory: the process that fits', 'The type of process for a given firm, then three points on orders, focus or make and buy', {
  build,
  verify: (s) => {
    const x = CASES.find((c) => s.prompt.text.startsWith(`Read this about ${c.firm}. ${c.text}`));
    return x !== undefined && sevenPoints(s) && s.answer[0]?.text.includes(`The firm needs ${x.type}, because`) === true;
  },
});
