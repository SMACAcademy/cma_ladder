/** K05.d3: a case without figures. One problem through the six steps of PRAISE, then one of three shorter questions on the same case. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** What the firm does. */
  what: string;
  trouble: string;
  /** What can be seen on the spot. The chain of whys, the obstacle and the idea rest on it. */
  seen: string;
  /** What is done about it today: a check at the end. */
  check: string;
  /** What the top does or fails to do. */
  top: string;
  /** What people say or do. */
  folk: string;
  count: string;
  whys: string;
  idea: string;
  block: string;
  helper: string;
  view: string;
  blind: string;
  /** The yardstick by which the firm judges itself. */
  own: string;
}
const CASES: Case[] = [
  { firm: 'Ashvini Clinic', what: 'runs a clinic with four wards', trouble: 'patients wait for hours on the day they go home, as their papers are not ready', seen: 'The pharmacy sends its slips for the bills only in the evening, and patients complain to the nurses.', check: 'A clerk reads all papers at the gate and sends the wrong ones back.', top: 'The director speaks of quality once a year and has turned down each request for training.', folk: 'Nurses say that papers are the clerk’s business.', count: 'the hours between the doctor’s word and the moment a patient leaves', whys: 'The papers come late. Why? The bill cannot be written. Why? The pharmacy sends its slip only in the evening', idea: 'a slip that the pharmacy sends for each patient at once', block: 'the pharmacy, which may fear more work', helper: 'the ward nurses, who hear the complaints', view: 'support services and timeliness', blind: 'The treatment itself is good, and the clinic wonders why patients grumble.', own: 'the result of the treatment' },
  { firm: 'Bhuvan Buses', what: 'runs buses between six towns', trouble: 'buses leave late and seats are dirty', seen: 'The depot has one hose, and the planning office leaves ten minutes between two trips.', check: 'An inspector looks at each bus in the evening and writes a report that nobody reads.', top: 'The owner asks for quality, but sends a bus out dirty if it brings one more trip.', folk: 'Drivers say that cleaning is the inspector’s matter.', count: 'the share of buses that leave within five minutes of the plan', whys: 'The bus leaves late. Why? It is still being cleaned. Why? There is only one hose, and only ten minutes between two trips', idea: 'a second hose and ten minutes more between two trips', block: 'the planning office, which may lose a trip a day', helper: 'the drivers, who know where the time is lost', view: 'timeliness and atmosphere', blind: 'No bus has broken down for a year, and the firm calls its quality perfect.', own: 'buses that do not break down' },
  { firm: 'Charulata Furniture', what: 'makes cupboards that buyers put together at home', trouble: 'screws are missing, and the drawings are hard to read', seen: 'The store counts the screws by hand, as the scale for the bags broke in spring. Complaints come in by telephone.', check: 'Two people open every tenth box before it is sent and add what is missing.', top: 'The board has named a quality officer and has not asked for a report since.', folk: 'Packers are never told what buyers write.', count: 'the number of calls about missing parts for each 1,000 boxes', whys: 'Screws are missing. Why? They are counted by hand. Why? The scale for the bags broke in spring', idea: 'bags that are filled by weight', block: 'the store, which has got used to counting by hand', helper: 'the people at the telephone, who know each complaint', view: 'fitness for use', blind: 'Each board has just the size of the drawing, and the firm is proud of it.', own: 'conformance to the drawing' },
  { firm: 'Deepshikha Publishers', what: 'prints school books', trouble: 'books reach schools after the term has begun, and leaves fall out', seen: 'The sales office takes orders until the last day. The glue should dry for three hours, but the lorry leaves after one.', check: 'A worker shakes each finished book and throws out those that lose a leaf.', top: 'The managing director wants “zero faults by March” and has given neither time nor money for it.', folk: 'The binders say that the glue is bought by others, so it is not their fault.', count: 'the share of schools that have all books on the first day', whys: 'Leaves fall out. Why? The glue does not hold. Why? It is dried for one hour and not for three, as the lorry is waiting', idea: 'a plan that starts the binding a week earlier', block: 'the sales office, which takes orders until the last day', helper: 'the binders, who see each weak book', view: 'timeliness and durability', blind: 'The texts have won a prize, so the firm sees no problem.', own: 'the content of the books' },
  { firm: 'Eshwari Sweets', what: 'sells boxes of sweets through forty shops', trouble: 'boxes arrive crushed, and some sweets are stale', seen: 'In the vans, which have no shelves, boxes are piled ten high.', check: 'The shops look into each box and send the bad ones back.', top: 'The founder calls quality “the soul of the house”, but praises only those who lower the cost.', folk: 'Riders who report a crushed box have to pay for it, so they keep silent.', count: 'the number of crushed boxes for each 1,000 sent, reported without a penalty', whys: 'Boxes are crushed. Why? They are piled ten high. Why? The van has no shelves', idea: 'shelves in the vans', block: 'the van manager, who would lose some of the space', helper: 'the riders, once they no longer have to pay', view: 'conformance on arrival and freshness', blind: 'When the boxes leave the kitchen, all of them are fine.', own: 'conformance at the moment when a box leaves the kitchen' },
  { firm: 'Falguni Tailors', what: 'makes uniforms for hospitals', trouble: 'sizes are mixed up and seams open after a few washes', seen: 'The thread was chosen for shirts, which are washed warm. The laundries of the hospitals wash hot. The buyer is judged by the price of the thread.', check: 'A supervisor measures each finished coat and sends the wrong ones back to the sewing room.', top: 'The partners have never asked a hospital what it needs. They say that they know their trade.', folk: 'Sewers are paid by the piece and do not stop for a crooked seam.', count: 'the number of coats that come back within a year for each 100 sold', whys: 'Seams open. Why? The thread is weak in hot water. Why? It was chosen for shirts, which are washed warm and not hot', idea: 'a thread made for hot water', block: 'the buyer, who is judged by the price of the thread', helper: 'the laundries of the hospitals, which see each seam', view: 'durability and fitness for use', blind: 'On the day of delivery, each coat looks perfect.', own: 'the look of a coat on the day of delivery' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Record<'cs' | 'stage' | 'views', (x: Case) => Part> = {
  cs: () => ({
    ask: '(b) Which of the six Cs of total quality are missing here? Name three, each with a sign from the case. (3 marks)',
    title: '(b) Three missing Cs',
    points: [],
    guide: [],
  }),
  stage: (x) => ({
    ask: '(b) At which stage of quality work does the firm stand today? Why is this not enough, and what would the next stages add? (3 marks)',
    title: '(b) Stage of quality work',
    points: [
      `**Today: inspection.** ${x.check} This comes after the work. It works in the detection mode.`,
      '**Why this is not enough.** The faulty work has been paid for already, each fault comes again on the next day, and those who do the work rely on the check behind them. Some faults get through.',
      `**What comes next.** Quality control would take samples during the work and correct it. Quality assurance would remove the cause, for example by ${x.idea}. Total quality management would bring in all who have a part in it, also ${x.block.split(',')[0]}.`,
    ],
    guide: ['Inspection or detection, shown by the check of today', 'Waste is paid for, faults return, and responsibility is passed on', 'Control during the work, assurance through design and process, total quality with all departments'],
  }),
  views: (x) => ({
    ask: '(b) The firm and its customers do not mean the same thing by quality. Explain this with the views of quality, and say what follows for the measures of the firm. (3 marks)',
    title: '(b) Two views of quality',
    points: [
      `**The view of the firm.** ${x.blind} It judges by a yardstick of its own: ${x.own}.`,
      `**The view of the customers.** They look at ${x.view}. For them, quality is what they get and how they get it. Something can be good by the firm’s yardstick and still fail them.`,
      `**What follows.** The firm must ask its customers and then measure what they feel, here ${x.count}. A target for what is good already changes nothing.`,
    ],
    guide: [`The firm judges by its own yardstick: ${x.own}`, `Customers look at ${x.view}`, `A measure of what customers feel, such as ${x.count}`],
  }),
};
const MISSING: Record<string, [string, string, string][]> = {
  'Ashvini Clinic': [['Commitment', 'the director speaks once a year and pays for no training', 'The top must give time and money'], ['Culture', 'nurses take the papers for somebody else’s business', 'Training must make quality a part of each post'], ['Co-operation', 'the pharmacy sends its slips only in the evening, and the clerk sends wrong papers back', 'They should plan the way of the papers in one team']],
  'Bhuvan Buses': [['Commitment', 'the owner sends out a dirty bus for one more trip', 'People follow what the top does, not what it says'], ['Culture', 'drivers leave cleaning to the inspector', 'It must become a normal part of the work'], ['Control', 'the reports of the inspector are read by nobody', 'Records help only if somebody acts on them']],
  'Charulata Furniture': [['Commitment', 'the board named an officer and asked for nothing more', 'Quality cannot be handed to one person'], ['Customer focus', 'packers never hear what buyers write', 'Complaints must reach those who can prevent them'], ['Control', 'missing screws are found and added, but the scale has been broken since spring', 'Findings must lead to a correction']],
  'Deepshikha Publishers': [['Commitment', 'a slogan with a date, but neither time nor money', 'The top must provide the means'], ['Culture', 'the binders pass the blame on to those who buy the glue', 'Each fault should be a shared problem'], ['Co-operation', 'sales takes orders until the last day, and the binding has to live with it', 'A common plan would leave time for drying']],
  'Eshwari Sweets': [['Commitment', 'the founder praises only a lower cost', 'What is praised shows what counts'], ['Culture', 'riders pay for what they report, so they keep silent', 'Faults must be spoken about without fear'], ['Control', 'without honest reports, nobody knows how many boxes are crushed', 'A measure needs true figures']],
  'Falguni Tailors': [['Customer focus', 'the partners have never asked a hospital', 'The users decide what a good coat is'], ['Culture', 'sewers do not stop for a crooked seam, as only the number of pieces is paid', 'Pay and training must value good work'], ['Co-operation', 'the buyer is judged by the price of the thread, and the sewing room by the piece', 'Both should work for a seam that holds']],
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const kind = rng.pick(['cs', 'stage', 'views'] as const);
  const cs = MISSING[x.firm] as [string, string, string][];
  const b: Part = kind === 'cs'
    ? { ...SECOND.cs(x), points: cs.map(([c, sign, then]) => `**${c}:** ${sign}. ${then}.`), guide: cs.map(([c, sign]) => `${c}: ${sign}`) }
    : SECOND[kind](x);
  const steps = [
    `**Problem identification.** Customers are not content: ${x.trouble}. The team turns this into something that can be counted: ${x.count}.`,
    '**Ranking.** If there are several troubles, the team gives points for their weight and for how easily they can be measured and solved. It starts with one that is not too large, so that a success is seen soon.',
    `**Analysis.** The team asks “why?” again and again. “${x.whys}.” It stops at an answer that can be acted on.`,
    `**Innovation.** Ideas are collected first and judged later. One of them is ${x.idea}. The team asks who may stand in the way, here ${x.block}, and who can help, here ${x.helper}.`,
    '**Solution.** The best idea is carried out. All who are touched by it are informed early and trained, and the instructions are rewritten.',
    '**Evaluation.** After some months the team counts again and compares with the time before. It thanks those who took part. What is left is the next problem.',
  ];
  return {
    prompt: { text: `${x.firm} ${x.what}. Customers complain that ${x.trouble}. ${x.seen} ${x.check} ${x.blind} ${x.top} ${x.folk}\n\nA team is now to work on the complaints.\n\n(a) Take the team through the six steps of PRAISE. Say for each step what it does in this case. (4 marks)\n${b.ask}` },
    conventions: ['Two or three sentences for each step or point, linked to the case. Make sensible assumptions where the case is silent, and say so. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Six steps**', ...steps.map((t, i) => `${i + 1}. ${t}`), 'The idea in step 4 and what the others may think of it are assumptions. Other ideas are as good if they act on the cause.'].join('\n') },
      { text: [`**${b.title}**`, ...b.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
    ],
    guide: [
      step(1, `Part (a), problem and ranking: a complaint made countable, such as ${x.count}, and an order of work`),
      step(1, 'Part (a), analysis: a chain of “why?” that ends at a cause and not at a symptom'),
      step(1, 'Part (a), innovation: ideas, obstacles and helpers named from the case'),
      step(1, 'Part (a), solution and evaluation: training, a comparison with the time before, and a new round'),
      ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
    ],
    watch: [
      'The letters stand for problem, ranking, analysis, innovation, solution and evaluation. Keep the order.',
      'Do not jump to a solution in the first step.',
      'A list without the case earns about half.',
      ...(kind === 'cs' ? ['Another C earns the marks too, if a sign from the case fits it.'] : []),
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  return x !== undefined && s.guide.reduce((a, g) => a + g.marks, 0) === 7 && s.guide.length === 7 && (s.answer[0]?.text ?? '').includes(x.idea) && !(s.answer[1]?.text ?? '').includes('undefined');
};

export const praiseUnit = unitsFor('K05')(3, 'From complaint to improvement', 'A complaint taken through the six steps of PRAISE, and what the firm lacks', { build, verify });
