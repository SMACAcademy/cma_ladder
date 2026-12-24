/**
 * C35 Make or buy, and subcontracting: the topic pack. What buying saves and brings, limited machine hours,
 * freed hours, price steps, faulty parts, subcontracting of extra output, ancillary units, and what the figures miss.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C35';

const concepts: Concept[] = [
  { id: 'c1', title: 'What buying saves and what it brings', oneLiner: 'Set the costs that stop against the price, carriage, inspection and other costs that begin.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Busy machines and freed hours', oneLiner: 'When machines are full, a part also costs what its hours would earn elsewhere.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Several parts and too few hours', oneLiner: 'Buy first the part that sets an hour free at the lowest extra cost.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Price steps and quantity', oneLiner: 'A price that changes with quantity has to be worked out step by step.', links: ['c1'] },
  { id: 'c5', title: 'Faulty parts and two suppliers', oneLiner: 'Compare the cost of a good part in use, not the price on the bill.', links: ['c1', 'c8'] },
  { id: 'c6', title: 'Extra output: inside or outside', oneLiner: 'Overtime, one more machine or a subcontractor: the extra output decides which costs least.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Subcontractors and ancillary units', oneLiner: 'An ancillary unit is a small separate unit that lives mainly on one large firm’s orders and gets lasting help from it.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Beyond the figures', oneLiner: 'Supply, quality, secrecy, skill and workers may outweigh a small saving.', links: ['c5', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Meera Pumps: three parts for one month, and 5,100 machine hours. */
export const PARTS = [
  { name: 'Body', units: 1000, hours: 4, make: 220, buy: 268 },
  { name: 'Shaft', units: 800, hours: 2, make: 110, buy: 140 },
  { name: 'Cover', units: 1500, hours: 1, make: 60, buy: 80 },
] as const;
export const HOURS = 5100;
export const SHORT = PARTS.reduce((s, p) => s + p.units * p.hours, 0) - HOURS;
export const rate = (i: number) => {
  const p = PARTS[i] as (typeof PARTS)[number];
  return (p.buy - p.make) / p.hours;
};
/** 500 bodies free the 2,000 hours that are short. */
export const LEAST = (SHORT / 4) * 48;
/** At this price a cover would free an hour as cheaply as a body does. */
export const COVER_PRICE = 60 + 1 * 12;
/** Sprayers: 2 machine hours, 34 of contribution, 800 a month can be sold. */
export const SPRAYER = { hours: 2, each: 34, units: 800 } as const;
export const SPRAYER_GAIN = SPRAYER.units * SPRAYER.each - ((SPRAYER.units * SPRAYER.hours) / 4) * 48;
/** Yearly cost of assembling extra pumps in three ways, material apart. */
export const OUTSIDE = (pumps: number) => pumps * (260 + 15);
export const OVERTIME = (pumps: number) => pumps * (2 * 120 + 20) + 18_000;
export const MACHINE = (pumps: number) => 150_000 + pumps * 125;
/** A shaft from the workshop of a former foreman: price, dies, inspector. */
export const ANCILLARY = 112 + 240_000 / 60_000 + (12 * 4000) / 9600;
/** With such shafts: all 800 bought, and 100 bodies for the last 400 hours. */
export const WITH_ANCILLARY = 800 * (ANCILLARY - 110) + 100 * 48;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The supplier of covers hears that Meera Pumps buys bodies, and wants the order for covers. To what price must a cover fall before the firm would buy covers in place of bodies?',
    hints: ['A body bought frees an hour for ₹ 12. How many hours does a cover free?'],
    working: 'A cover frees 1 hour, so the firm would pay ₹ 12 more than the ₹ 60 it costs to make: ₹ 72.',
    explanation: 'Below ₹ 72. At that price a cover frees an hour for ₹ 12, just as a body does.',
    choices: [
      ['Below ₹ 108', 'Allowed a cover the same extra ₹ 48 as a body.', 'A body frees 4 hours for that sum, and a cover frees only 1.', 'key'],
      'Below ₹ 72',
      ['Below ₹ 68', 'Took ₹ 12 off the present price of ₹ 80.', 'Start from what a cover costs to make, ₹ 60, and add ₹ 12.'],
      ['Below ₹ 60', 'Asked for a price below the variable cost of making.', 'Hours are short, so the firm is ready to pay something to set them free.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Suppose 1,300 extra pumps are wanted next year, but only 600 in each of the two years after that. The machine would have to be hired for all three years. Which way costs less over the three years, and by how much?',
    hints: ['Add up the pumps of three years, and the hire of three years.'],
    working: 'Machine: 3 × ₹ 1,50,000 + 2,500 × ₹ 125 = ₹ 7,62,500. Subcontractor: 2,500 × ₹ 275 = ₹ 6,87,500.',
    explanation: 'The subcontractor, by ₹ 75,000. The machine wins in the first year and then stands idle for much of the time.',
    choices: [
      ['Machine, by ₹ 45,000', 'Looked at the first year only.', 'The hire goes on in the two weak years.', 'key'],
      ['Machine, by ₹ 3,75,000', 'Left out the hire of the machine.', 'It is paid in each of the three years.'],
      ['Machine, by ₹ 75,000', 'Worked out the difference but named the wrong way.', 'Over three years the machine costs ₹ 7,62,500, which is more.'],
      'Subcontractor, by ₹ 75,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

// ---------------------------------------------------------------- the picture: subcontractor and own machine

const X = (pumps: number) => 44 + pumps * 0.18;
const Y = (cost: number) => 220 - cost / 2000;
const costLines = [
  `<line x1="44" y1="15" x2="44" y2="220" stroke="currentColor" stroke-width="1.5"/>`,
  `<line x1="44" y1="220" x2="310" y2="220" stroke="currentColor" stroke-width="1.5"/>`,
  `<line x1="${X(0)}" y1="${Y(OUTSIDE(0))}" x2="${X(1400)}" y2="${Y(OUTSIDE(1400))}" stroke="currentColor" stroke-width="2.5"/>`,
  `<line x1="${X(0)}" y1="${Y(MACHINE(0))}" x2="${X(1400)}" y2="${Y(MACHINE(1400))}" stroke="currentColor" stroke-width="2.5" stroke-dasharray="7 4"/>`,
  `<circle cx="${X(1000)}" cy="${Y(OUTSIDE(1000))}" r="5"/>`,
  `<line x1="${X(1000)}" y1="${Y(OUTSIDE(1000))}" x2="${X(1000)}" y2="220" stroke="currentColor" stroke-dasharray="2 3"/>`,
  `<text x="${X(0) - 5}" y="${Y(MACHINE(0)) + 4}" text-anchor="end">1.5</text>`,
  `<text x="${X(0) - 5}" y="${Y(300_000) + 4}" text-anchor="end">3.0</text>`,
  `<text x="4" y="11">Cost, ₹ lakh a year</text>`,
  `<text x="${X(1000)}" y="236" text-anchor="middle">1,000</text>`,
  `<text x="310" y="252" text-anchor="end">Extra pumps a year</text>`,
  `<text x="60" y="118">Own machine</text>`,
  `<text x="112" y="186">Subcontractor</text>`,
].join('');
const picture = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 258"><g fill="currentColor" font-size="12">${costLines}</g></svg>`;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What does a firm really save when it stops making a part?**',
      'Not the figure on the cost sheet. Sort every cost into one of three groups:',
      '- costs that **stop**: material, piece wages, power, a machine hired for this part, a supervisor who would leave;',
      '- costs that **go on**: rent, shared salaries, depreciation by years, workers who cannot be moved;',
      '- costs that **begin**: price, carriage, inspection, interest on a deposit.',
      '',
      'Buying pays if what stops is more than what begins. Then ask a second question: what happens to the hours and the space that become free? If they stand empty, they are worth nothing. If they can earn something, that sum counts for buying.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Meera Pumps is short of machine hours',
    md: [
      `Meera Pumps uses three parts and has ${n(HOURS)} machine hours a month. To make every part it would need ${n(SHORT + HOURS)} hours, so ${n(SHORT)} hours are short and some parts must be bought.`,
      '',
      'Which ones? Buying a part costs extra and sets hours free. Divide the one by the other. A body costs ₹ 48 more to buy and frees 4 hours: **₹ 12 an hour**. That is the cheapest way to free an hour.',
      '',
      `So buy bodies: ${n(SHORT)} ÷ 4 = 500 of them, at an extra cost of 500 × ₹ 48 = ${r(LEAST)}. Make the other 500 bodies, all the shafts and all the covers.`,
      '',
      'Notice that the body has the **highest** extra cost for each part. Ranked by the part, it would have been bought last.',
    ].join('\n'),
    table: {
      caption: 'What it costs to free one machine hour',
      head: ['Part', 'Needed', 'Hours each', 'Make (₹)', 'Buy (₹)', 'Extra (₹)', 'Extra for an hour (₹)'],
      rows: PARTS.map((p, i) => [p.name, n(p.units), String(p.hours), n(p.make), n(p.buy), n(p.buy - p.make), i === 0 ? `**${n(rate(i))}**` : n(rate(i))]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Would it pay to buy still more bodies?',
    steps: [
      { title: 'A use for more hours', md: `The firm could sell ${n(SPRAYER.units)} garden sprayers a month. Each contributes ₹ 34 and needs 2 machine hours, so an hour would earn ₹ 17.` },
      { title: 'The price of an hour', md: 'Another body bought frees 4 hours for ₹ 48, or ₹ 12 an hour. An hour earns ₹ 17 and costs ₹ 12, so it pays.' },
      { title: 'How far to go', md: 'The sprayers need 800 × 2 = 1,600 hours, so 400 more bodies are bought. The market stops the plan here, not the machines.' },
      { title: 'The gain', md: `800 × ₹ 34 − 400 × ₹ 48 = ₹ 27,200 − ₹ 19,200 = ${r(SPRAYER_GAIN)} a month.` },
      { title: 'The highest price to pay', md: 'With sprayers waiting, making a body costs ₹ 220 + 4 × ₹ 17 = ₹ 288. That is the most the firm should pay for a body while the sprayers can use the hours.' },
    ],
  },
  {
    type: 'example',
    title: 'Extra pumps: overtime, a subcontractor or one more machine',
    md: [
      'Meera Pumps expects to assemble 900 more pumps a year than its workers can manage. Material costs the same in every case.',
      '',
      '- **Overtime.** Wages of ₹ 120 are paid double, variable overhead is ₹ 20, and supervision costs ₹ 18,000 a year.',
      '- **Subcontractor.** The charge is ₹ 260 a pump, and carriage is ₹ 15.',
      '- **One more machine.** Its hire and its operator cost ₹ 1,50,000 a year, and other cost is ₹ 125 a pump.',
      '',
      `At 900 pumps the **subcontractor** is cheapest. The machine costs the same as the subcontractor at ₹ 1,50,000 ÷ (₹ 275 − ₹ 125) = **1,000 pumps**, and less beyond that. So the choice hangs on how sure the firm is of its demand.`,
    ].join('\n'),
    table: {
      caption: 'Cost of a year at three levels of extra output (₹)',
      head: ['Extra pumps', 'Overtime', 'Subcontractor', 'Own machine'],
      rows: [600, 900, 1300].map((q) => {
        const costs = [OVERTIME(q), OUTSIDE(q), MACHINE(q)];
        return [n(q), ...costs.map((c) => (c === Math.min(...costs) ? `**${n(c)}**` : n(c)))];
      }),
    },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: 'Cost of a year against extra pumps. The line of the subcontractor starts from nil and rises steeply. The line of the own machine starts at ₹ 1.5 lakh and rises more slowly. They cross at 1,000 pumps, where each costs ₹ 2.75 lakh. The subcontractor is cheaper to the left of that point and the machine to the right.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Ancillary units, faulty parts and price steps',
    md: [
      `**An ancillary unit.** A former foreman of Meera Pumps opens a workshop and offers shafts at ₹ 112. The firm lends dies that cost ₹ 2,40,000 and serve for 60,000 shafts, and pays an inspector ₹ 4,000 a month. It takes 9,600 shafts a year. A shaft then costs ₹ 112 + ₹ 4 + ₹ 5 = **${r(ANCILLARY)}**, only ₹ 11 more than making it. Interest on the money put into the dies is left out here. If a question gives a rate of interest for tools or machines, add it as a cost.`,
      `That is ₹ 5.50 for an hour set free. Now the shafts are bought first: 800 × ₹ 11 + 100 bodies × ₹ 48 = ${r(WITH_ANCILLARY)}, in place of ${r(LEAST)}.`,
      '',
      '**Faulty parts.** A lot of 1,000 parts is bought at ₹ 90. Checking costs ₹ 4,500. The 100 faulty parts fetch ₹ 18 each. A good part costs (₹ 90,000 + ₹ 4,500 − ₹ 1,800) ÷ 900 = ₹ 103.',
      '',
      '**Price steps.** A part costs ₹ 50 for the first 2,000 a year and ₹ 45 after that. Making costs ₹ 35 a part and ₹ 72,000 a year. The first step saves 2,000 × ₹ 15 = ₹ 30,000. The other ₹ 42,000 needs 4,200 parts at ₹ 10. The two are equal at 6,200 parts.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why would a large firm help a small one?**',
      'The large firm gets parts made to its own design, in small lots, without putting its own money into plant and buildings. The small unit gets steady orders, training and often tools and material. Many units of this kind stand near large works in India.',
      'The tie has a weak side. The small unit suffers at once if its one buyer cuts orders or pays late. The large firm depends on a unit that it does not control. Written agreements, a second source and prompt payment keep the tie healthy.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**When should a dearer choice win?**',
      'When the figures miss something large. A late part may stop the line. A supplier may raise the price once the firm has sold its own machine. Drawings may reach a rival. Skilled people who leave may not come back.',
      'State the saving first, and then say which of these risks could wipe it out. A list of risks without the figure is not an answer, and neither is the figure alone.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Costs that count in make or buy', 'Those that stop if the part is bought, and those that begin.', 'Stop: material, piece wages. Begin: price, carriage, inspection.', 'Comparing the price with full cost.'),
  card('c1', 'Fixed cost in make or buy', 'It counts only if it stops or begins with the choice.', 'Hire of a machine used for this part alone counts. A share of rent does not.', 'Leaving out every fixed cost, or counting them all.'),
  card('c1', 'Workers who cannot be moved', 'Their pay goes on after the part is bought, so it is not saved.', '40% of wages kept on: only 60% is saved.', 'Taking direct wages as saved in full.'),
  card('c2', 'Most to pay when machines are full', 'Variable cost + hours for the part × what an hour earns elsewhere.', '₹ 220 + 4 × ₹ 17 = ₹ 288.', 'Adding the contribution of one whole unit of the other product.'),
  card('c2', 'Freed hours and the market', 'Units of the new product = the lower of what the hours can make and what can be sold.', '6,000 could be made, 4,300 sold: count 4,300.', 'Counting every unit that could be made.'),
  card('c3', 'Which part to buy first', 'The one with the lowest (buying price − variable cost) ÷ hours.', 'Body ₹ 12, shaft ₹ 15, cover ₹ 20: buy bodies first.', 'Ranking by extra cost for a part.'),
  card('c3', 'How many parts to buy', 'Hours short ÷ hours for a part. If all its units are not enough, go on to the next part.', '2,000 ÷ 4 = 500 bodies.', 'Buying all units of a part when a few would do.'),
  card('c3', 'Sending out one operation', 'If only one operation is short of time, compare a finished part from outside with sending out that operation alone.', 'Own cutting, outside grinding.', 'Counting the outside charge without the own cost it saves.'),
  card('c4', 'Making against a stepped price', '(Fixed cost − saving on the first step) ÷ saving on a later part, + the first step.', '₹ 42,000 ÷ ₹ 10 + 2,000 = 6,200.', 'Using one price for all parts.'),
  card('c4', 'Buying extra for a lower price', 'Compare total sums paid, less what the parts not needed would fetch.', '9,000 at ₹ 128 less resale, against 8,000 at ₹ 139.', 'Counting the cut in price on parts that are not needed.'),
  card('c5', 'Cost of a good part', '(Price of the lot + checking − scrap) ÷ good parts.', '₹ 92,700 ÷ 900 = ₹ 103.', 'Dividing by all the parts bought.'),
  card('c5', 'Two suppliers with different quality', 'Add to each price what its faulty parts cost.', '5% more faults at ₹ 240 each add ₹ 12 a part.', 'Choosing the lower price.'),
  card('c6', 'Subcontract or overtime', 'Compare the charge and carriage with overtime wages, variable overhead and extra supervision.', '₹ 275 against ₹ 260 and ₹ 18,000 a year.', 'Taking wages at the normal rate.'),
  card('c6', 'Own machine or subcontractor', 'Equal at yearly fixed cost ÷ (outside cost − own variable cost).', '₹ 1,50,000 ÷ ₹ 150 = 1,000 pumps.', 'Hiring for one good year when later years are weak.'),
  card('c6', 'Highest charge to a subcontractor', 'Price to the buyer − own material − carriage − special cost − profit wanted, each for one unit.', '₹ 262 − ₹ 113 − ₹ 7 − ₹ 6 − ₹ 15 = ₹ 121.', 'Taking off own wages that are not paid.'),
  card('c7', 'Ancillary unit', 'A small separate unit that makes parts mainly for one large firm, with lasting help from it.', 'Units near a tractor plant that make seats and hoods.', 'Calling it a department of the large firm.'),
  card('c7', 'Cost of a part from an ancillary unit', 'Price + dies ÷ parts they serve + yearly help ÷ parts of a year.', '₹ 112 + ₹ 4 + ₹ 5 = ₹ 121.', 'Charging the dies to the first year.'),
  card('c7', 'Loss of material at a subcontractor', 'Material sent = material in the unit ÷ (1 − rate of loss).', '4.5 kg ÷ 90% = 5 kg.', 'Adding the rate to the finished weight.'),
  card('c8', 'Points beyond the figures', 'Quality, delivery, secrecy, later price, skill, workers, a second source.', 'A cheap bolt that comes late can stop the line.', 'Giving a list without first giving the saving.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A large bus maker trains the workers of a small ancillary unit and charges nothing for it. What does the bus maker gain?',
    hints: ['Who uses the parts that these workers make?'],
    working: 'The unit’s parts go into the buses. Fewer faulty parts and less waste help the bus maker as well.',
    explanation: 'Better parts at a lower price. The help is a cost of those parts, and it should be repaid in this way.',
    choices: [
      ['A share in the ownership of the unit', 'Took help for ownership.', 'The unit stays a separate business with its own owner.', 'key'],
      ['The profit that the unit earns', 'Took the unit for a branch of the large firm.', 'The profit belongs to the owner of the unit.'],
      'Better parts for its own buses',
      ['Freedom from checking the parts', 'Thought that training makes checks needless.', 'Parts from outside still have to be checked.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A part has a variable cost of ₹ 80 and can be bought at ₹ 95. All machines are busy, and the hours that one part takes would earn a contribution of ₹ 25 in other work. The manager says: “Make it. ₹ 80 is less than ₹ 95.” What is the best reply?',
    hints: ['What is given up when a part is made?'],
    working: '₹ 80 + ₹ 25 = ₹ 105 to make, against ₹ 95 to buy.',
    explanation: 'Buy it. Making a part uses hours worth ₹ 25, so it really costs ₹ 105.',
    choices: [
      ['Make it, as buying costs ₹ 15 more', 'Left out what the hours would earn.', 'With busy machines, those hours are not free.', 'key'],
      ['Make it, as buying costs ₹ 40 more', 'Added the lost contribution to the cost of buying.', 'It is lost if the part is made, not if it is bought.'],
      ['Buy it, as making costs ₹ 25 more', 'Took the lost contribution as the whole difference.', 'Buying also costs ₹ 15 more in cash.'],
      'Buy it, as making really costs ₹ 10 more',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A new supplier offers a part at a price a tenth below what the firm would save by not making it. The firm would sell its only machine for the part. What should it look into first?',
    hints: ['After the machine is sold, who holds the stronger hand?'],
    working: 'Once the machine has gone, the firm cannot go back to making. A rise in price could then turn the saving into a loss.',
    explanation: 'How long the price will hold. The choice is hard to undo, and the saving rests on that price.',
    choices: [
      ['How much was paid for the machine', 'Took a past price for a reason.', 'It is spent. Only what the machine fetches now counts.', 'key'],
      'How long the supplier will hold the price',
      ['How much profit the supplier makes on it', 'Looked at the gain of the other side.', 'The firm’s own cost and safety of supply matter to it.'],
      ['How much office cost the part now carries', 'Took a shared cost for a saving.', 'That cost will be charged to other work and goes on.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Supplier A asks ₹ 100 a part, and all its parts are good. Supplier B asks ₹ 92, but 8% of its parts are faulty and have to be thrown away at once. Which supplier is cheaper for each good part?',
    hints: ['Take 100 parts from B. What do they cost, and how many can be used?'],
    working: '100 parts from B cost ₹ 9,200, and 92 of them are good: ₹ 9,200 ÷ 92 = ₹ 100.',
    explanation: 'They cost the same. B’s lower price is just used up by its faulty parts.',
    choices: [
      ['B, by ₹ 8', 'Compared the prices only.', 'Eight parts in every hundred are paid for and thrown away.', 'key'],
      ['B, by about ₹ 0.64', 'Added 8% to the price of B.', 'Divide by the share of good parts: ₹ 92 ÷ 92%.'],
      ['A, by ₹ 8', 'Turned the difference in price round.', 'A has the higher price. Only its quality is better.'],
      'Neither, as both cost the same',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A firm makes 5,000 parts a year at ₹ 60 of variable cost and ₹ 20 of fixed cost. The fixed cost is ₹ 70,000 of depreciation on an old machine that has no other use and no sale value, and ₹ 30,000 of pay for an operator who would leave. A supplier offers the part at ₹ 68. What should the firm do?',
    hints: ['Which part of the fixed cost would really stop?'],
    working: 'Buying: 5,000 × ₹ 68 = ₹ 3,40,000. It saves 5,000 × ₹ 60 + ₹ 30,000 = ₹ 3,30,000.',
    explanation: 'Make the part. The operator’s pay would stop, but the depreciation only spreads a price already paid.',
    choices: [
      ['Buy, and save ₹ 60,000 a year', 'Compared the price with the full cost of ₹ 80.', 'The depreciation is not a payment that stops.', 'key'],
      ['Make, and save ₹ 40,000 a year', 'Left out all the fixed cost.', 'The operator’s pay would stop if the part were bought.'],
      'Make, and save ₹ 10,000 a year',
      ['Buy, and save ₹ 30,000 a year', 'Counted only the pay of the operator.', 'Buying also costs ₹ 8 more than the variable cost of each part.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what buying really saves'),
  cardsLevel(T, 2, 'Cards: make, buy or send out'),
  questionLevel(T, 3, 'recognition', 'Know the cost and the supplier', 10, 0.8, {
    templateIds: ['C35.what-happens-to-the-cost', 'C35.form-of-supply', 'C35.true-ancillary-units', 'C35.tf-beyond-the-figures'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'What a part costs', 8, 0.7, {
    templateIds: ['C35.full-cost-of-a-bought-part', 'C35.cost-of-a-good-part', 'C35.parts-to-buy-in-a-busy-month', 'C35.most-to-pay-when-machines-are-full'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Suppliers and scarce hours', 10, 0.7, {
    templateIds: ['C35.price-that-would-win-the-order', 'C35.cheaper-supplier-with-more-faults', 'C35.buying-more-for-a-lower-price', 'C35.true-beyond-the-figures'],
    handwrittenIds: hwIds(T, 2, 4),
  }),
  questionLevel(T, 7, 'medium', 'Work sent outside', 10, 0.7, {
    templateIds: ['C35.subcontract-or-work-overtime', 'C35.unit-cost-with-material-sent-out', 'C35.highest-charge-for-a-subcontractor', 'C35.part-from-an-ancillary-unit'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Make or buy', definition: 'The choice between making a part inside and buying it from outside.' },
  { term: 'Cost that stops', definition: 'A cost paid now that would not be paid after the choice.' },
  { term: 'Landed cost', definition: 'What a bought part costs by the time it can be used: price, carriage and checking.' },
  { term: 'Freed capacity', definition: 'Machine hours, space or people set free when a part is no longer made.' },
  { term: 'Subcontracting', definition: 'Giving a stated job to an outside firm, often on material supplied by the buyer.' },
  { term: 'Job charge', definition: 'The sum a subcontractor asks for the work on one unit.' },
  { term: 'Ancillary unit', definition: 'A small separate unit that makes parts mainly for one large firm, with lasting help from it.' },
  { term: 'Price step', definition: 'A quantity at which the price of a part changes.' },
  { term: 'Die', definition: 'A tool that gives a part its shape and serves for a limited number of parts.' },
  { term: 'Second source', definition: 'Another supplier kept ready in case the first one fails.' },
  { term: 'Stop-gap supply', definition: 'Parts bought for a short time only, while the firm’s own works are full.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M4',
    unitTitle: 'Marginal costing in short-term decisions',
    title: 'Make or buy, and subcontracting',
    summary:
      'What buying a part saves and what it brings, the most to pay when machines are busy, which of several parts to buy when hours are short, price steps, faulty parts, overtime against a subcontractor or one more machine, ancillary units, and the risks that the figures leave out.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
