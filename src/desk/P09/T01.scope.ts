/** T01.d3: theory. Six questions of a firm and the area of operations management each belongs to, goods against services, long and short decisions, and the name of the subject. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

/** What each area settles, in a sentence. */
const AREA = {
  Location: 'This area settles where a works, a store or a branch is to stand.',
  'Layout and handling': 'This area arranges rooms and machines, and the ways of goods and people between them.',
  'Product design': 'This area settles what is offered, and what it must be able to do.',
  'Process design': 'This area settles by which steps and machines the work is done.',
  'Planning and control': 'This area settles how much is done, when and by whom, and watches whether it happens.',
  Quality: 'This area sets the standard, checks the work against it, and removes causes of faults.',
  Materials: 'This area buys, stores and hands out what the work needs.',
  Maintenance: 'This area keeps machines and buildings fit to run.',
} as const;
type Area = keyof typeof AREA;

interface Case {
  firm: string;
  does: string;
  /** 'a ceiling fan', 'the fan': something that can be stored. */
  good: string;
  /** 'a repair at the customer’s home': a service of the same firm. */
  service: string;
  /** What the customer has to do or bring while the service is given. */
  contact: string;
  /** How the quality of the service shows. */
  judged: string;
  /** Always with one question of location and one of quality. */
  asks: readonly (readonly [ask: string, area: Area])[];
}
const CASES: Case[] = [
  {
    firm: 'Pavan Fans', does: 'makes ceiling fans and repairs them at the homes of customers', good: 'A ceiling fan', service: 'a repair at home', contact: 'the customer opens the door, describes the noise and waits', judged: 'by a fitter who comes on time and by a fan that stays quiet',
    asks: [['In which town should a second works stand?', 'Location'], ['Why do nine fans in a thousand hum, and how can this be stopped?', 'Quality'], ['How many copper coils should lie in the store?', 'Materials'], ['Which orders go on the winding machine on Monday?', 'Planning and control'], ['Should the blades be pressed or cast?', 'Process design'], ['How often must the press be oiled and checked?', 'Maintenance']],
  },
  {
    firm: 'Annapurna Ovens', does: 'makes bakery ovens and trains bakers to use them', good: 'An oven', service: 'a day of training', contact: 'the bakers take part, ask and try things out', judged: 'by how well the bakers can work afterwards',
    asks: [['Should the new works be near the steel mill or near the port?', 'Location'], ['Which test must each oven pass before it leaves?', 'Quality'], ['Should the welding shop be next to the paint shop?', 'Layout and handling'], ['Shall the new oven burn gas, or gas and wood?', 'Product design'], ['How many ovens are to be made in each week of March?', 'Planning and control'], ['From whom are the glass doors bought, and in what lots?', 'Materials']],
  },
  {
    firm: 'Sharada Books', does: 'prints school books and runs a lending library', good: 'A printed book', service: 'an hour in the library', contact: 'the readers come in, search and ask', judged: 'by quiet rooms, quick help and books that are in their place',
    asks: [['In which part of the city should the second library open?', 'Location'], ['How many pages with weak print may a book have before it is sent back?', 'Quality'], ['When should the binding machine be stopped for its yearly repair?', 'Maintenance'], ['Should the shelves for children stand next to the entrance?', 'Layout and handling'], ['How many reels of paper must be ordered in May?', 'Materials'], ['In which order are the 40 titles printed before June?', 'Planning and control']],
  },
  {
    firm: 'Godavari Dairy', does: 'fills milk and runs milk bars at railway stations', good: 'A packet of milk powder', service: 'the serving of a guest at the bar', contact: 'the guest orders, waits and drinks on the spot', judged: 'by a short wait, clean glasses and a friendly word',
    asks: [['At which three stations should new milk bars open?', 'Location'], ['How is each tanker tested before its milk is let in?', 'Quality'], ['Should milk be heated in vats or in a steady flow through pipes?', 'Process design'], ['Which flavours shall the new drink have, and what size of bottle?', 'Product design'], ['How many litres are to be filled on each day of the festival week?', 'Planning and control'], ['How often are the seals of the pumps to be changed?', 'Maintenance']],
  },
  {
    firm: 'Malwa Spectacles', does: 'grinds lenses and tests eyes in its shops', good: 'A pair of lenses', service: 'an eye test', contact: 'the customer sits, reads the letters and answers', judged: 'by care, by patience and by glasses that suit the customer',
    asks: [['Should the next shop be in the market or beside the hospital?', 'Location'], ['By how much may a lens differ from the prescription?', 'Quality'], ['Should lenses be polished by hand or by a machine?', 'Process design'], ['Where in the works should the grinding tables stand, so that lenses are carried less?', 'Layout and handling'], ['How many blank lenses of each kind should be kept?', 'Materials'], ['Who grinds which orders this afternoon?', 'Planning and control']],
  },
  {
    firm: 'Tista Cycles', does: 'builds bicycles and lends them out by the hour', good: 'A bicycle', service: 'the loan of a bicycle for an hour', contact: 'the rider comes, chooses, rides and brings the bicycle back', judged: 'by a bicycle that is there at once, in good order, and by easy return',
    asks: [['In which district should the second works be built?', 'Location'], ['How is each weld of a frame to be tested?', 'Quality'], ['Shall the new model have three gears or seven?', 'Product design'], ['Should the frames be painted before or after the brakes are fitted?', 'Process design'], ['After how many hours of use must the brakes of a lent bicycle be looked at?', 'Maintenance'], ['How many saddles and tyres must be bought for April?', 'Materials']],
  },
];

const lower = (t: string) => `${t.charAt(0).toLowerCase()}${t.slice(1)}`;
const upper = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;
/** Four differences between goods and services, in the words of the case. */
const differences = (x: Case): readonly (readonly [name: string, text: string])[] => [
  ['Stock', `${x.good} can be made today and sold next month. For ${x.service} this cannot be done: an hour that nobody uses is lost.`],
  ['The customer’s part', `Few buyers ever see how ${lower(x.good)} is made. In ${x.service}, ${x.contact}.`],
  ['Checking', `${x.good} can be measured and tested before it is handed over. The quality of ${x.service} shows only while it is given or later, ${x.judged}.`],
  ['Place', `Goods can be made in one large works and sent out. ${upper(x.service)} has to be given where the customers are, so the firm has to come close to them.`],
];
const LONG = 'The question of **location** binds longest, for many years, as land, buildings and staff cannot be moved at little cost.';
const SHORT = 'The question of **quality** comes up each day, as work has to be checked and put right all the time. The other questions lie in between.';

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const asks = rng.shuffle(x.asks);
  return {
    prompt: {
      text: `${x.firm} ${x.does}. At a meeting, six questions are on the table:\n${asks.map(([q]) => `- ${q}`).join('\n')}\n\n(a) Name for each question the area of operations management that it belongs to, and say what the area settles. (3 marks)\n(b) The firm makes goods and gives a service. Explain four differences between the two that matter for operations, with examples from this firm. (2 marks)\n(c) Which of the six questions binds the firm longest, and which one comes up each day? (1 mark)\n(d) Why is the subject called operations management today, and no longer production management? (1 mark)`,
    },
    conventions: ['One or two sentences are enough for each question in (a) and for each difference in (b).', 'In (c), another question may be named as well, if the reason is good.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Six questions and their areas**', ...asks.map(([q, a], i) => `${i + 1}. ${q} **${a}.** ${AREA[a]}`)].join('\n') },
      { text: ['**(b) Goods and services**', ...differences(x).map(([n, t], i) => `${i + 7}. **${n}.** ${t}`)].join('\n') },
      { text: `**(c) and (d) Time, and the name**\n11. ${LONG} ${SHORT}\n12. **The name.** Production makes people think of factories and goods. But ${x.service} also turns inputs into something that customers pay for, and it has to be designed, planned and checked as well. The word operations covers both.` },
    ],
    guide: [
      ...asks.map(([, a], i) => step(0.5, `Part (a), question ${i + 1}: ${lower(a)}, with what this area settles`)),
      ...differences(x).map(([n]) => step(0.5, `Part (b): ${lower(n)}, with an example from the firm`)),
      step(1, 'Part (c): location binds longest, and quality comes up each day, with a reason'),
      step(1, 'Part (d): services have inputs, a conversion and outputs too'),
    ],
    watch: [
      'Product design asks what is offered. Process design asks how it is made.',
      'Location asks for the place on the map, and layout for the place inside the works.',
      'A list of differences without the firm earns only a part of the marks.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d+\. /.test(l));
  const areas = x.asks.map(([, a]) => a);
  return x.asks.every(([q, a]) => s.prompt.text.includes(`- ${q}`) && answer.includes(`${q} **${a}.** ${AREA[a]}`)) && new Set(areas).size === 6 && areas.includes('Location') && areas.includes('Quality')
    && points.length === 12 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 12 && s.guide.reduce((t, g) => t + g.marks, 0) === 7;
}

export const scopeUnit = unitsFor('T01')(3, 'Theory: what operations management settles', 'Six questions and their areas, goods against services, long and short decisions, and the name of the subject', { build, verify });
