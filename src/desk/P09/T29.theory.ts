/** T29.d4: theory. Four parts of one firm, their kind and the rule for each, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  does: string;
  regular: string;
  use: string;
  insurance: string;
  harm: string;
  capital: string;
  life: string;
  rotable: string;
  round: string;
}
const SCENES: Scene[] = [
  { firm: 'Himsagar Drinks', does: 'fills bottles on four lines', regular: 'rubber seals for the filling heads', use: 'dozens are used up each month', insurance: 'a second shaft for the only washing machine', harm: 'the works would stand still for four months until a new one is made', capital: 'gears that were offered with a new line', life: 'the line will need one or two of them in twelve years', rotable: 'the pumps of all lines', round: 'a faulty pump is exchanged and is back on the shelf after three weeks' },
  { firm: 'Tarini Port', does: 'loads ships with six cranes', regular: 'brake linings and oil filters', use: 'they are changed at each service', insurance: 'a transformer for the power supply of the port', harm: 'no crane could move for half a year', capital: 'wire drums that can be ordered together with a new crane', life: 'a crane needs a new drum once or twice in thirty years', rotable: 'the hoisting motors', round: 'a motor is taken out after a fixed number of hours, overhauled and fitted to another crane' },
  { firm: 'Aksharam Papers', does: 'makes paper day and night', regular: 'drive belts and lamps', use: 'some are needed every week', insurance: 'a control unit for the paper machine, of a type that is no longer built', harm: 'without it the machine could not run at all', capital: 'heavy rollers, bought with the machine', life: 'each lasts for years, and three or four will be needed in its life', rotable: 'the vacuum pumps', round: 'the workshop needs two weeks to make a pump as good as new' },
  { firm: 'Vayu Air Services', does: 'flies small aircraft to hill towns', regular: 'tyres and brake pads', use: 'they wear out after a known number of landings', insurance: 'a spare radar for the only landing field in the hills', harm: 'no aircraft could land there in bad weather for months', capital: 'landing gear legs, bought with the aircraft', life: 'one or two are likely to be needed in the life of the fleet', rotable: 'the engines', round: 'an engine is taken off after a fixed number of hours, overhauled and fitted to another aircraft' },
  { firm: 'Shila Cement', does: 'burns and grinds cement', regular: 'filter bags', use: 'about forty are used up each month', insurance: 'a main gear for the only kiln', harm: 'a new one takes eleven months to make', capital: 'sets of steel liners, bought with a new mill', life: 'the mill will need a few sets in its life', rotable: 'the fans and their motors', round: 'a worn fan is balanced and gets new bearings, and then waits on the shelf for its next use' },
];

const kinds = (x: Scene): Part => ({
  ask: '(a) Say for each of the four what kind of spare it is, and by which rule the firm should decide how many to hold. (4 marks)',
  title: '(a) Four kinds of spares',
  points: [
    `**Regular spares: ${x.regular}.** Here ${x.use}, so the need can be forecast from past use. The stock must last until the next delivery, with a buffer for a high need. The buffer is larger if a missing part is dear.`,
    `**Insurance spare: ${x.insurance}.** It will most likely never be used, but ${x.harm}. The firm compares its price with the chance of the failure times the loss that the spare avoids.`,
    `**Capital spares: ${x.capital}.** Here ${x.life}. The number is fixed once, when the machine is bought. One more pays as long as the chance that it is needed times the loss without it is not below its price.`,
    `**Rotable spares: ${x.rotable}.** They are not used up: ${x.round}. The number follows from the units taken out in a week times the weeks of their round, and a few more for uneven weeks.`,
  ],
  guide: ['Regular spares, with a stock for the lead time and a buffer', 'Insurance spare, with price against chance × loss', 'Capital spares, judged one after the other when the machine is bought', 'Rotable spares, with units taken out × length of the round'],
});

const ENDS: Record<'dead' | 'records' | 'less', (x: Scene) => Part> = {
  dead: (x) => ({
    ask: '(b) A new manager wants to scrap every part that has not moved for two years. Advise the manager in three points. (3 marks)',
    title: '(b) Parts that do not move',
    points: [
      `**Not moving is not the same as useless.** An insurance spare, such as ${x.insurance}, is meant to lie still. To scrap it could cost far more than its place on the shelf.`,
      '**Ask two questions for each part.** Is there still a machine that it fits? What would stop without it, and for how long? Only parts with no machine, spoiled parts and needless numbers should go.',
      '**Get what one can for the rest.** Dead stock may be sold to the maker, to a dealer or to a firm that still runs such machines. Then find out why it was left over, so that it does not grow again.',
    ],
    guide: ['Parts held for a rare disaster are meant to lie still', 'Check of machine and harm for each part', 'Sale of dead stock, and a look at its cause'],
  }),
  records: () => ({
    ask: '(b) Name three things that the records of the store should show for each spare part, and say what each is used for. (3 marks)',
    title: '(b) Records for each part',
    points: [
      '**Code, place and machines.** One code stops the same part from being held under two names. The list of machines tells at once which parts become useless when a machine is sold.',
      '**Use in the past.** Dates and numbers show how fast a part moves. The firm needs them to forecast the need, and to set the stock and its buffer.',
      '**Supplier, price and delivery time.** The longer the delivery takes, the more parts are needed to cover it. The record also shows which suppliers keep their dates.',
    ],
    guide: ['Code, place and machines, and their use', 'Past use, and its use for the forecast', 'Supplier, price and delivery time, and their use'],
  }),
  less: (x) => ({
    ask: '(b) The stock of spares ties up too much money. Suggest three ways to lower it without more standstills. (3 marks)',
    title: '(b) Less stock, but no more standstills',
    points: [
      '**Shorten the wait for parts.** A supplier may agree to hold them and to deliver within hours, with a penalty for delay. A stock that has to last for a shorter time can be smaller.',
      '**Share and standardise.** Dear parts that are seldom needed can be held together with other works or firms. If new machines are of one make, one stock serves them all.',
      `**Plan the need and speed up repairs.** The store gets the dates of all planned services and buys for them in time. Faulty units, such as ${x.rotable}, go to the workshop at once, so that fewer of them are away.`,
    ],
    guide: ['Shorter delivery or stock held by the supplier', 'Shared stock or fewer makes of machines', 'Link with the plan of services, or faster repair of rotable units'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [kinds(x), ENDS[rng.pick(['dead', 'records', 'less'] as const)](x)];
  return {
    prompt: {
      text: [
        `${x.firm} ${x.does}. Its store has to think about four groups of parts:`,
        `- **${x.regular.charAt(0).toUpperCase()}${x.regular.slice(1)}:** ${x.use}.`,
        `- **${x.rotable.charAt(0).toUpperCase()}${x.rotable.slice(1)}:** ${x.round}.`,
        `- **${x.insurance.charAt(0).toUpperCase()}${x.insurance.slice(1)}:** a failure is most unlikely, but ${x.harm}.`,
        `- **${x.capital.charAt(0).toUpperCase()}${x.capital.slice(1)}:** ${x.life}, and they are hard to get later.`,
        '',
        a.ask,
        b.ask,
      ].join('\n'),
    },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'The kind of a spare depends on how it is needed, not on its price alone.',
      'Insurance and capital spares differ: the first will most likely never be used, of the second some will be.',
      'Name the rule for the number to hold. The kind alone earns only a part of the mark.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && [x.regular, x.insurance, x.capital, x.rotable].every((t, i) => s.answer[0]?.text.split('\n')[i + 1]?.includes(t));
};

export const theoryUnit = unitsFor('T29')(4, 'Theory: four kinds of spares', 'The kind of four spare parts and the rule for the number to hold, then three points on a second question', { build, verify });
