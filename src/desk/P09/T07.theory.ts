/** T07.d4: theory. The two costs of a batch in a firm's case, why they balance, two assumptions that fail there, a claim to be judged, and shorter set-ups. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  does: string;
  setUp: string;
  hold: string;
  /** Two facts of the firm, the assumption that each one breaks, and what to do about it. */
  breaks: readonly (readonly [fact: string, assumption: string, remedy: string])[];
  claim: string;
  reply: string;
  quicker: string;
}
const CASES: Case[] = [
  {
    firm: 'Hiranya Dairies', does: 'fills twelve kinds of flavoured milk on a single line',
    setUp: 'rinsing the line, the milk lost in the pipes, and the hours in which nothing is filled', hold: 'power for the cold store, money tied up in milk, and bottles that pass their date',
    breaks: [['flavoured milk may be sold for only 21 days', 'that goods can be kept as long as one likes', 'No batch may be larger than the demand of these days, less the days that shops need.'], ['in May, three times as much is sold as in December', 'that demand is even', 'Batches are worked out for each season, or planned week by week.']],
    claim: 'A full cold store is a sign of good planning', reply: 'It is not. A full store costs money each day, and it hides faults of the line. Good planning keeps as much stock as the two costs call for.',
    quicker: 'Light flavours are filled before dark ones, so that a short rinse is enough.',
  },
  {
    firm: 'Aruna Pressings', does: 'stamps 40 kinds of brackets for car makers on one large press',
    setUp: 'changing the heavy die, trial strokes and scrap, and the output that is lost meanwhile', hold: 'interest on steel and work, racks, and rust on parts that wait too long',
    breaks: [['the best batches of all 40 brackets together would need 9,000 hours a year, but the press has 6,000', 'that each batch can be planned by itself', 'Hours for making and for set-ups are added up. The batches are stretched, or the set-ups shortened.'], ['the brackets go to the next shop hour by hour, while the press still runs', 'that a batch comes into the store all at once', 'The holding cost is multiplied by 1 − demand ÷ output, which gives a larger batch.']],
    claim: 'The larger the batch, the cheaper each bracket', reply: 'This holds only for the set-up cost. The cost of holding a bracket grows with the batch. Beyond the economic batch, the total goes up again.',
    quicker: 'The next die is made ready beside the press while the present job still runs.',
  },
  {
    firm: 'Mekhala Prints', does: 'prints cotton cloth in some 300 patterns',
    setUp: 'washing the screens, mixing the colours, and the first metres that cannot be sold', hold: 'money tied up in cloth, shelves, and price cuts for patterns that are no longer asked for',
    breaks: [['a pattern is in fashion for about ten weeks', 'that goods can be kept as long as one likes', 'The batch is limited to what can surely be sold in these weeks.'], ['nobody can tell in advance which of the patterns will sell', 'that demand is known', 'The firm starts with small batches and prints again what sells.']],
    claim: 'Washing the screens costs so much that each pattern should be printed only once', reply: 'For patterns that sell well, this would mean cloth for a long time or empty shelves. The cost of washing has to be set against the cost of unsold cloth.',
    quicker: 'Screens are cleaned away from the machine, and a second set stands ready.',
  },
  {
    firm: 'Sharavati Tiles', does: 'bakes floor tiles in nine colours in one kiln',
    setUp: 'cooling the kiln, cleaning it and heating it again, with fuel burnt for nothing', hold: 'space in the yard, breakage, and interest on the money in the tiles',
    breaks: [['the yard has room for only 40,000 tiles', 'that there is room for each batch', 'The largest batch that fits is taken, if the economic batch is larger.'], ['tiles leave for the building sites from the second day of a run', 'that a batch comes into the store all at once', 'The highest stock is below the batch. The formula with 1 − demand ÷ output is the right one.']],
    claim: 'As the yard is ours, stock costs nothing', reply: 'This is wrong. Money is tied up in the tiles, and some of them break. Only the rent of the yard may be left out, if the space has no other use.',
    quicker: 'Colours that bake at the same heat follow each other, so that the kiln need not cool down.',
  },
  {
    firm: 'Devika Sweets', does: 'makes 25 kinds of laddus and barfis in four large pans',
    setUp: 'scrubbing the pan, heating it, and the first tray that is only good for tasting', hold: 'cooling, sweets that dry out, and money tied up in ghee and nuts',
    breaks: [['barfis taste stale after nine days', 'that goods can be kept as long as one likes', 'A batch must be sold within these days, even if the formula gives more.'], ['a third of the sales of the year falls into the two weeks before Diwali', 'that demand is even', 'These weeks are planned by themselves, with output spread over the days before.']],
    claim: 'The formula gives 412 kg, so a pan of 400 kg is of no use', reply: 'The cost curve is flat near its lowest point. With 400 kg instead of 412, the cost of the year hardly changes, and a full pan is easier to work with.',
    quicker: 'Sweets with the same base follow each other, and spare pans are heated in advance.',
  },
  {
    firm: 'Kaveri Labels', does: 'prints labels for medicine bottles in 500 designs',
    setUp: 'new plates, new inks, a check of the first sheets, and paper that is thrown away', hold: 'interest, locked cupboards for approved labels, and labels that become useless when the text changes',
    breaks: [['the text of a label may be changed by order of the authorities at any time', 'that goods in stock keep their value', 'The risk of useless labels is added to the holding cost, which makes the batch smaller.'], ['the paper mill gives a rebate of 8% on orders of ten tonnes', 'that the price of material does not depend on the quantity', 'The totals of set-ups, stock and paper are compared for the batches in question.']],
    claim: 'Our customers order each month, so we must print each design once a month', reply: 'The size of a batch follows from the two costs. A design with a small demand may be printed twice a year, and one with a large demand each week.',
    quicker: 'Inks are mixed beforehand, and plates are fixed with a quick lock.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const breaks = rng.shuffle(x.breaks);
  return {
    prompt: {
      text: `${x.firm} ${x.does}. The planner wants to work with economic batches. Two facts are known: ${breaks[0]![0]}; and ${breaks[1]![0]}.\n\n(a) Which costs of this firm belong to a set-up, and which to holding stock? (2 marks)\n(b) Explain why the total is lowest where the two costs of the year are equal. (1 mark)\n(c) Which assumption of the simple formula does each of the two facts break, and what should the planner do about it? (2 marks)\n(d) Somebody in the firm says: “${x.claim}.” Give your view. (1 mark)\n(e) How could this firm shorten its set-ups, and what would that do to the batch and to the stock? (1 mark)`,
    },
    conventions: ['Give each point two or three sentences. No calculation is asked for.'],
    checkpoints: [],
    answer: [
      { text: `**(a) and (b) Two costs and their balance**\n1. **Set-up cost** comes once for each batch, whatever its size. Here it is ${x.setUp}.\n2. **Holding cost** grows with the units in stock and with the time that they wait. Here it is ${x.hold}.\n3. **Balance.** Larger batches cut the set-up cost of the year and raise the holding cost. As long as set-ups cost more than stock, a somewhat larger batch saves more than it adds. Once stock costs more, it is the other way round. So the total is lowest where both are equal.` },
      { text: ['**(c) Two assumptions that fail**', ...breaks.map(([f, a, r], i) => `${i + 4}. **The fact that ${f}** breaks the assumption ${a}. ${r}`)].join('\n') },
      { text: `**(d) and (e) The claim, and shorter set-ups**\n6. **“${x.claim}.”** ${x.reply}\n7. **Shorter set-ups.** ${x.quicker} As a set-up then costs less, smaller batches pay. The stock falls, and each product can be made more often. The batch moves with the square root: a set-up at a quarter of the cost halves it.` },
    ],
    guide: [
      step(1, 'Part (a): costs that come once for each batch, with examples from the firm'),
      step(1, 'Part (a): costs of units that wait, with examples from the firm'),
      step(1, 'Part (b): one cost falls and the other rises, and they balance where they are equal'),
      ...breaks.map(([, a]) => step(1, `Part (c): the assumption ${a}, with a way to deal with it`)),
      step(1, 'Part (d): a view on the claim, with a reason that weighs both costs'),
      step(1, 'Part (e): a way to shorten set-ups, a smaller batch and less stock'),
    ],
    watch: [
      'Take the examples from the case. General lists earn only a part of the marks.',
      'An assumption that fails does not make the idea useless. Say what the planner should do instead.',
      'Shorter set-ups make batches smaller, and not larger.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  return s.prompt.text.includes(x.does) && s.prompt.text.includes(x.claim) && answer.includes(x.reply) && answer.includes(x.setUp) && answer.includes(x.hold)
    && x.breaks.every(([f, a, r]) => s.prompt.text.includes(f) && answer.includes(`${f}** breaks the assumption ${a}. ${r}`))
    && points.length === 7 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('T07')(4, 'Theory: batches in a firm of today', 'The two costs, their balance, two assumptions that fail, a claim to be judged, and shorter set-ups', { build, verify });
