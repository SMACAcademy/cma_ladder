/** T20.d3: theory. What changes in a given firm when it goes over to just in time, then three points on aims, elements or steps. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Works {
  firm: string;
  text: string;
  lots: string;
  suppliers: string;
  quality: string;
  machines: string;
}
const WORKS: Works[] = [
  { firm: 'Bharani Bicycles', text: 'It makes frames in lots for a whole month. It buys tubes from nine makers, the cheapest one each time. Checkers sort out bad welds at the end. The welding, painting and fitting shops stand far apart, and machines are mended when they break.', lots: 'Frames for a month at a time fill the halls. In future, small lots follow the use of the next shop, which needs much shorter set-ups', suppliers: 'Nine makers of tubes are played off against each other. In future, one or two get long contracts, know the plan and bring small loads often', quality: 'Bad welds are found at the end. In future, each welder checks the own work and stops when a fault appears, so that its cause is removed', machines: 'Shops stand apart, and repairs follow breakdowns. In future, machines for one family of frames stand together, and those who work at them clean and check them daily' },
  { firm: 'Ruchira Footwear', text: 'It cuts leather for ten weeks ahead by a forecast. Six tanneries deliver, and each load is counted and checked at the gate. One pair in twelve is mended after the last step. Cutting, sewing and gluing are separate departments, and a stopped press waits for the mechanic.', lots: 'Leather is cut for ten weeks by a forecast. In future, the orders of shops start the work, and only what sewing has used is cut again', suppliers: 'Six tanneries deliver, and all loads are checked. In future, one or two proven tanneries bring sound leather straight to the cutting tables', quality: 'Pairs are mended after the last step. In future, a fault is stopped where it arises, and simple gauges make mistakes in gluing impossible', machines: 'Departments pass on piles, and a stopped press waits. In future, a cell cuts, sews and glues one kind of shoe, and daily care prevents stops' },
  { firm: 'Shrishti Switches', text: 'It keeps parts for four months, so that nobody ever has to wait. A buyer asks for new prices each quarter and changes suppliers often. Testing takes place in a separate room, where faulty switches pile up. The moulding machine needs five hours for a change, and each worker knows one machine only.', lots: 'Parts for four months cover every delay. In future, cards limit the stock between the steps, and the change of the mould is cut from hours to minutes', suppliers: 'Suppliers change with the price of the quarter. In future, a few near ones are chosen for quality and dates, and are told the plan of the coming weeks', quality: 'Faulty switches pile up in a test room. In future, each step tests at once, and the line stops until the cause is found', machines: 'One worker knows one machine. In future, people learn several tasks in a cell, look after their machines and help where work piles up' },
  { firm: 'Mayura Furniture', text: 'It builds cupboards for stock and fills three stores. Boards come once a quarter from a mill 900 km away. Scratches are painted over before delivery. Boards cross the yard five times, and the saw stood still for nine days last year.', lots: 'Cupboards are built for three full stores. In future, dealers’ orders set the pace, and small lots of each kind are made every week', suppliers: 'Boards come once a quarter from far away. In future, a mill nearby brings small loads each week, with some stock kept until this runs safely', quality: 'Scratches are painted over. In future, the firm asks where they arise, and covers the trolleys or shortens the way', machines: 'Boards cross the yard five times, and the saw broke down. In future, machines stand in the order of the work, and the saw is cared for by a plan' },
  { firm: 'Tarini Garments', text: 'Each sewer passes on bundles of 100 collars. Buttons and thread for a year lie in the store. Faults are noted at the last table and mended by a special team. Cutting is in one house and sewing in another, and needles are changed only when they break.', lots: 'Bundles of 100 wait at each sewer. In future, a few pieces or single ones move on, and the next sewer calls for more', suppliers: 'Buttons and thread for a year are bought at once. In future, a supplier refills a small box each week under a contract for the year', quality: 'A special team mends the faults. In future, the sewer who finds a fault calls out at once, and the cause is removed at the table', machines: 'Two houses share the work, and needles break. In future, cutting and sewing stand together, and needles are changed by a plan before they break' },
];

const change = (x: Works): Part => ({
  ask: '(a) The firm wants to go over to just in time. Show what has to change in lots and stock, suppliers, quality, and machines and people. Start from what it does today. (4 marks)',
  title: '(a) Today and with just in time',
  points: [`**Lots and stock.** ${x.lots}.`, `**Suppliers.** ${x.suppliers}.`, `**Quality.** ${x.quality}.`, `**Machines and people.** ${x.machines}.`],
  guide: ['Small lots, called for by need, in place of what is done today', 'Few, sure suppliers with small and frequent loads', 'Faults prevented at the source, and not sorted out at the end', 'Layout, upkeep or skills that let the work flow'],
});

const ENDS: Record<'aims' | 'elements' | 'steps', () => Part> = {
  aims: () => ({
    ask: '(b) State three aims of just in time, and explain each of them. (3 marks)',
    title: '(b) Aims of just in time',
    points: [
      '**Only what customers want, when they want it.** Goods without a buyer tie up money. So output follows use and not a forecast.',
      '**Faultless goods.** Without stock, a faulty part stops the next step. Each step must therefore pass on sound parts only.',
      '**No waste and a short time.** Stock, waiting and needless movement are removed, so that an order passes quickly. The growth of people’s skills, and products without needless extras, would be other good answers.',
    ],
    guide: ['One aim, explained', 'A second aim, explained', 'A third aim, explained'],
  }),
  elements: () => ({
    ask: '(b) Just in time is one element of lean operations. Explain three others. (3 marks)',
    title: '(b) Other elements of lean operations',
    points: [
      '**The whole value stream.** The firm looks at the complete path from the supplier of material to the buyer, and not only at its own machines.',
      '**Teams.** People work in teams, know what their work means for the whole, and improve it themselves.',
      '**Perfect quality as a goal.** The number of faults is brought down again and again, and no level is taken as good enough. Machines set up by product or in cells would be another good answer.',
    ],
    guide: ['One element, explained', 'A second element, explained', 'A third element, explained'],
  }),
  steps: () => ({
    ask: '(b) How should the firm go about the change, so that it does not end in missed deliveries? Give three points. (3 marks)',
    title: '(b) Going over step by step',
    points: [
      '**Begin small.** One line or one kind of product goes first. What is learnt there is carried over to the others.',
      '**Lower the stock slowly.** Each cut brings a problem to light, such as late loads or breakdowns. Its cause is removed before the next cut.',
      '**Win and train the people.** They learn several tasks, may stop the line and offer ideas. They must know that ideas do not cost them their jobs. Suppliers need time and a plan as well.',
    ],
    guide: ['A trial on one line or product', 'Stock lowered step by step, with causes removed', 'Training and trust of the people, or time for the suppliers'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(WORKS);
  const a = change(x);
  const b = ENDS[rng.pick(['aims', 'elements', 'steps'] as const)]();
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other changes that fit the case earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Name what the firm does today, and then what takes its place.',
      'If the stock is only moved to the supplier, nothing is won.',
      'Low stock comes at the end of the change, and not at its beginning.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = WORKS.find((w) => s.prompt.text.startsWith(`Read this about ${w.firm}. ${w.text}`));
  return x !== undefined && sevenPoints(s) && s.answer[0]?.text.includes(x.lots) === true;
};

export const changeUnit = unitsFor('T20')(3, 'Theory: from full stores to just in time', 'What changes in a given firm, then three points on aims, elements of lean work or the way there', { build, verify });
