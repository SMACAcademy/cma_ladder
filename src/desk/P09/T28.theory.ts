/** T28.d4: theory. How to treat two very different items of one firm, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  does: string;
  /** What wears out: 'the ovens' */
  slow: string;
  signs: string;
  /** What fails suddenly: 'the heating rods' */
  sudden: string;
  many: string;
  visit: string;
}
const SCENES: Scene[] = [
  { firm: 'Ushas Bakeries', does: 'bakes bread in twenty towns', slow: 'the delivery vans', signs: 'an old van needs more fuel and repairs each year and brings less when sold', sudden: 'the heating rods of the ovens', many: '900 rods', visit: 'an oven must cool down for half a day before one rod can be changed' },
  { firm: 'Himgiri Cinemas', does: 'runs sixty halls', slow: 'the cooling plants', signs: 'an old plant uses more power each summer and needs more repairs', sudden: 'the ceiling lamps', many: '7,000 lamps', visit: 'a scaffold must be put up between the rows of seats for each lamp' },
  { firm: 'Vetri Textiles', does: 'weaves cotton cloth', slow: 'the looms', signs: 'an old loom makes more faulty cloth and stops more often', sudden: 'the small belts of the looms', many: '3,000 belts', visit: 'a loom stands still for an hour while one belt is changed' },
  { firm: 'Nagarik Bus Service', does: 'carries passengers in a large town', slow: 'the buses', signs: 'an old bus needs more fuel and more time in the workshop', sudden: 'the door switches', many: '2,400 switches', visit: 'a bus must leave the road for a whole trip when one switch fails' },
  { firm: 'Amrita Hospitals', does: 'runs nine hospitals', slow: 'the lifts', signs: 'an old lift needs more visits from the service firm each year', sudden: 'the batteries of the bedside monitors', many: '1,500 batteries', visit: 'a nurse must bring a spare monitor each time that one battery fails' },
];

const methods = (x: Scene): Part => ({
  ask: `(a) Explain how the firm should decide on the replacement of ${x.slow} on the one hand and of ${x.sudden} on the other. Give four points. (4 marks)`,
  title: '(a) Two kinds of items, two methods',
  points: [
    `**Kind of failure.** ${x.slow.charAt(0).toUpperCase()}${x.slow.slice(1)} wear out little by little: ${x.signs}. In contrast, ${x.sudden} work fully until they fail, and there are no rising costs to watch.`,
    `**Best age for ${x.slow}.** For each age, the firm adds the loss in value and all running costs and divides by the years. The age with the lowest average is best. If interest matters, it uses present values and divides by the sum of the factors.`,
    `**Two policies for ${x.sudden}.** Either each one is replaced when it fails, or all are replaced on fixed days, with single replacements in between. For this the firm needs records of how long new ones last.`,
    `**Why a group may pay here.** There are ${x.many}, and ${x.visit}. If all are changed on one planned day, each costs far less. The firm should compare the monthly cost of both policies.`,
  ],
  guide: ['Slow wear against sudden failure, for these items', 'Lowest average yearly cost gives the best age', 'Single or group replacement, from records of life', 'Group replacement saves the cost of single visits; monthly costs decide'],
});

const ENDS: Record<'interest' | 'better' | 'records', (x: Scene) => Part> = {
  interest: (x) => ({
    ask: `(b) Should interest be brought into the decision on ${x.slow}? Answer in three points. (3 marks)`,
    title: '(b) Interest in the decision',
    points: [
      '**Why.** The price is paid at the start, while repairs are paid over many years. A rupee paid later weighs less, because the money can earn interest until then.',
      '**How.** Each payment is multiplied by the present value factor of its date. The total is divided by the sum of the factors, which gives an equal yearly cost for each age.',
      '**What it changes.** Late repairs weigh less, so a longer life becomes more attractive. For low rates and short lives, the best age often stays the same, and the simple average will do.',
    ],
    guide: ['Payments fall on different dates', 'Present values divided by the sum of the factors', 'Effect: speaks for a longer life, often no change'],
  }),
  better: (x) => ({
    ask: `(b) A better kind comes on the market soon after the firm has bought ${x.slow}. What should guide the decision whether to change now? Give three points. (3 marks)`,
    title: '(b) A better kind on the market',
    points: [
      '**The past does not count.** What was paid for the present ones is spent, whatever the firm does. Only what they would bring if sold today still matters.',
      '**Compare coming years.** The next year with a present one costs its running costs and the fall in its resale value. This is set against the lowest average yearly cost of the better kind.',
      '**Look beyond the figures.** Better quality, safety, training of the staff and a possible further improvement next year may tip the scale. A firm that always waits, however, never gains from progress.',
    ],
    guide: ['Price paid in the past plays no part', 'Next year of the old kind against the lowest average of the new', 'Factors beyond the figures, with examples'],
  }),
  records: (x) => ({
    ask: `(b) The firm has no records of how long ${x.sudden} last. How can it find out, and what care is needed? Give three points. (3 marks)`,
    title: '(b) Finding out how long items last',
    points: [
      '**A test.** A number of new items are put to work on the same day, and each month those that still work are counted. The fall from month to month, divided by the number at the start, is the share that fails in that month.',
      '**Records from now on.** Each item gets a card or a code with the date on which it was put in and the date of its failure. After some time these data replace the estimate.',
      '**Care.** The number tested must be large enough, and the items must work under the usual conditions. A new make, or longer hours of use, calls for new data.',
    ],
    guide: ['Test of a batch, with the share failing in each month', 'Records of start and failure for each item', 'Enough items, usual conditions, new data after a change'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [methods(x), ENDS[rng.pick(['interest', 'better', 'records'] as const)](x)];
  return {
    prompt: { text: `${x.firm} ${x.does}. It owns many machines and thousands of small parts.\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Name the item in each point. A general text on replacement does not answer the question.',
      'There is no best age for an item that fails suddenly. The question there is one by one or all together.',
      'Average cost means the average for a year or a month, not the total cost of a policy.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && [x.signs, x.many, x.visit].every((t) => s.answer[0]?.text.includes(t));
};

export const theoryUnit = unitsFor('T28')(4, 'Theory: replacing two kinds of items', 'How to decide on items that wear out and on items that fail suddenly, then three points on a second question', { build, verify });
