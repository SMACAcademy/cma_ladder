/** K18.d4: a case without figures. The four blocks of the life cost for one asset, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  thing: string;
  one: string;
  get: string;
  run: string;
  care: string;
  end: string;
  /** What went wrong the last time. */
  past: string;
  /** What cannot be put into a figure. */
  soft: string;
}
const CASES: Case[] = [
  { firm: 'Dhruva Hospital', thing: 'a scanner', one: 'scanner', get: 'a room with lead walls and training for the staff', run: 'power, contrast fluid and the people who work with it', care: 'yearly checks and a new tube every few years', end: 'the safe removal of parts that give off radiation', past: 'The last one was the cheapest on offer and stood still for 40 days in its second year.', soft: 'the comfort and safety of patients' },
  { firm: 'Ganga Ferries', thing: 'a passenger ferry', one: 'ferry', get: 'the delivery from the yard and the licence for passengers', run: 'fuel, crew and harbour dues', care: 'cleaning the hull each year and a new engine after some time', end: 'breaking it up without spilling oil', past: 'The last one burned a third more fuel than its maker had said.', soft: 'the safety of the passengers' },
  { firm: 'Shikhar Hotels', thing: 'lifts for a hotel of nine floors', one: 'lifts', get: 'the building work in the shafts and the tests before opening', run: 'power by day and by night', care: 'the monthly check of the ropes and spare parts', end: 'taking out the old cabins while guests are in the house', past: 'The last ones were bought by price alone, and guests were stuck in them more than once.', soft: 'the impression that the hotel leaves on its guests' },
  { firm: 'Pragati School Trust', thing: 'buses for its schools', one: 'buses', get: 'registration, seat belts and the training of drivers', run: 'fuel, drivers and insurance', care: 'tyres, brakes and a spare bus for days of repair', end: 'handing them over for scrap under the rules for old vehicles', past: 'The last ones were second-hand, and nobody knows what each of them cost in repairs.', soft: 'the trust of parents' },
  { firm: 'Surya Dyers', thing: 'a plant that cleans waste water', one: 'plant', get: 'the permit, the tanks and the first months of trial', run: 'chemicals, power and the removal of sludge', care: 'new filters and pumps', end: 'cleaning the soil under the tanks', past: 'The last one was too small after two years, as nobody had asked how fast the works would grow.', soft: 'the health of the people who live by the river' },
  { firm: 'Vasundhara Farms', thing: 'a harvester', one: 'harvester', get: 'the transport from the port and a shed', run: 'fuel and a trained driver in the season', care: 'new blades and a full check before each harvest', end: 'its transport to a dealer who takes it for parts', past: 'The last one broke down in the week of the harvest, and the spare part took a month to come.', soft: 'the jobs of the people who cut by hand' },
  { firm: 'Megha Data', thing: 'servers for its data centre', one: 'servers', get: 'the move of all data and the tests before the start', run: 'power for the servers and for their cooling', care: 'new disks and updates of the software', end: 'wiping the data and handing the servers over as e-waste', past: 'The last ones were cheap, but cooling them cost more than the servers themselves.', soft: 'the good name of the firm if data are lost' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const blocks = (x: Case): Part => ({
  ask: `(a) Describe the four blocks of cost that this purchase will cause over its whole life, and say how you would bring them to one figure. (4 marks)`,
  title: '(a) The four blocks',
  points: [
    `**Acquisition.** This is more than the price. It holds all that is needed until the work can begin: search, freight and fitting, and here also ${x.get}.`,
    `**Operation.** This is what is used up by the work itself, year after year: here ${x.run}. Over the years it often comes to more than the price.`,
    `**Maintenance.** This keeps things in order: here ${x.care}. Days of standstill belong here too, as far as they cost sales.`,
    `**Disposal.** At the end come removal and cleaning up, here ${x.end}, less what a sale brings. All four blocks are then brought to money of today with factors and added up. Depreciation and loan interest are not added, since the price and the rate already hold them.`,
  ],
  guide: [`Acquisition: price and all that is needed before the start, such as ${x.get}`, `Operation: ${x.run}`, `Maintenance: ${x.care}, and the cost of standstill`, `Disposal: ${x.end}; all blocks discounted and added, without depreciation and interest on top`],
});

const SECOND: Record<'gain' | 'data' | 'limits', (x: Case) => Part> = {
  gain: (x) => ({
    ask: '(b) Give three reasons why a purchase by price alone can go wrong. Use what happened the last time. (3 marks)',
    title: '(b) Why the price alone misleads',
    points: [
      `**The price is the smaller part.** ${x.past} What this cost the firm came after the purchase, and no list of prices had shown it.`,
      '**Most cost is settled by the choice.** What an asset uses and how often it fails come with its design. After the purchase, the owner can change little.',
      '**The two budgets lie apart.** The buyer is praised for a low price, while another department pays for running and repairs. A life cost figure at the time of buying brings both together.',
    ],
    guide: ['Later cost is missing in the price, shown by what happened the last time', 'Use and failures are settled by the choice of the asset', 'Purchase and running are judged apart'],
  }),
  data: (x) => ({
    ask: '(b) Which information should the firm collect before and after the purchase, so that the next choice is a better one? Give three points. (3 marks)',
    title: '(b) Information to collect',
    points: [
      `**Before: values that the seller guarantees.** Use, output and repair times should stand in the contract, with a payment if they are missed. ${x.past}`,
      '**During use: a record for each unit.** Hours, use, repairs and days of standstill belong to the single asset, not to the department. Only then can makes and ages be compared.',
      '**Later: a comparison with the estimate.** After a year or two the firm should set the real cost against the plan, find out why they differ, and use this for the next purchase and for the time of replacement.',
    ],
    guide: ['Guaranteed values from the seller, linked to what happened the last time', 'Hours, use, repairs and standstill recorded for each asset', 'Real cost compared with the estimate, and lessons drawn'],
  }),
  limits: (x) => ({
    ask: '(b) State three limits of a life cost study that the board should keep in mind. (3 marks)',
    title: '(b) Limits of the study',
    points: [
      '**Later years are guesses.** Prices, hours and the length of life can turn out otherwise. The study should show at which value of each guess the choice would turn.',
      `**Not everything has a figure.** The study cannot hold ${x.soft}. This should be named beside the figure, and may decide if two offers lie close together.`,
      `**It takes time and good records.** ${x.past} If nobody kept the cost of the old purchase, the study rests on what sellers say. The work pays for large assets, not for small ones.`,
    ],
    guide: ['Estimates of later years are uncertain and should be varied', `Points without a figure, here ${x.soft}`, 'Effort and lack of records'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [blocks(x), SECOND[rng.pick(['gain', 'data', 'limits'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: { text: `${x.firm} needs ${x.thing}. ${x.past} This time the board has three offers on its table, sorted by price. The new cost accountant asks for two weeks to work out the life cost of each offer.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each block or point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Name costs of this asset. A list that would fit any machine earns little.',
      'Do not list depreciation beside the price, or loan interest beside discounting.',
      'Use the story of the last purchase. It is there for a reason.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.get, x.run, x.care, x.end].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('K18')(4, 'Case: more than the price', 'The four blocks of the life cost for one asset, then why price misleads, which data to keep, or the limits', { build, verify });
