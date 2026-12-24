/** T21.d3: theory. One step for people, material, machines and management of a firm, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  does: string;
  people: string;
  forPeople: string;
  material: string;
  forMaterial: string;
  machines: string;
  forMachines: string;
  manage: string;
  forManage: string;
  output: string;
}
const SCENES: Scene[] = [
  { firm: 'Paridhan Shirts', does: 'sews shirts for shops', people: 'new sewers learn by watching others for months', forPeople: 'give them a short course with an experienced sewer, so that they reach full speed sooner', material: 'a tenth of the cloth is thrown away as remnants', forMaterial: 'plan the cutting of several sizes together, so that less cloth is left over', machines: 'old sewing machines often stop', forMachines: 'service the sewing machines on fixed dates and replace the worst ones', manage: 'nobody knows in the morning which order comes first', forManage: 'publish a plan of the day the evening before', output: 'good shirts' },
  { firm: 'Annapurna Bakery', does: 'bakes bread and cakes', people: 'everyone can do only one task, and work stops if one person is ill', forPeople: 'train each person for a second and a third task', material: 'dough is left over at the end of each shift', forMaterial: 'forecast the sales of each weekday and mix smaller batches', machines: 'the oven is half empty in the afternoon', forMachines: 'bake full loads in fewer hours', manage: 'ideas of the bakers are never answered', forManage: 'hold a short meeting each week and try out the best idea', output: 'loaves and cakes sold' },
  { firm: 'Vayu Fans', does: 'assembles fans', people: 'the assemblers lift each motor from the floor and tire by noon', forPeople: 'bring the motors to working height and add short breaks', material: 'blades from one supplier often do not fit', forMaterial: 'agree on clear limits with the supplier and check a sample of each lot', machines: 'one slow testing bench holds up the whole line', forMachines: 'add a second bench at this step only', manage: 'the aim for the month is so high that nobody takes it seriously', forManage: 'set an aim within reach and show the result each week', output: 'fans that pass the test' },
  { firm: 'Sahyog Clinic', does: 'treats patients in three small towns', people: 'nurses spend two hours a day on forms', forPeople: 'let an office clerk or a simple program fill in what repeats on the forms', material: 'medicines pass their date in the cupboard', forMaterial: 'use the oldest packs first and order smaller amounts', machines: 'the X-ray machine is free in the morning, while people wait in the evening', forMachines: 'give appointments spread over the day', manage: 'each of the three houses works in its own way', forManage: 'compare the three houses and let each learn from the best', output: 'patients treated well, without a second visit for the same trouble' },
  { firm: 'Aksharam Books', does: 'prints and binds books', people: 'good printers leave because their pay never rises', forPeople: 'share a part of each gain with those who made it possible', material: 'paper gets damp in the yard and must be thrown away', forMaterial: 'store the paper in a dry room close to the machine', machines: 'changing from one book to the next takes three hours', forMachines: 'prepare all it can for the next book while the machine still runs', manage: 'the output of single departments is not measured', forManage: 'measure each department and look first at the one that holds up the rest', output: 'bound books without faults' },
];

const sides = (x: Scene): Part => ({
  ask: '(a) Suggest one step for people, one for material, one for machines and one for management, and say how each raises productivity. (4 marks)',
  title: '(a) Four steps for the firm',
  points: [
    `**People.** The firm should ${x.forPeople}. Then more useful work comes out of the same paid hours, and labour productivity rises.`,
    `**Material.** The firm should ${x.forMaterial}. The same output then needs less material. The work and the energy spent on waste are saved as well.`,
    `**Machines.** The firm should ${x.forMachines}. More output comes out of machines that are paid for in any case, so the productivity of capital rises.`,
    `**Management.** The firm should ${x.forManage}. This costs little, and it helps people and machines to lose less time.`,
  ],
  guide: ['A step for people, with its effect on output for each hour', 'A step for material, with its effect on waste', 'A step for machines, with its effect on the use of capital', 'A step for management, with its effect'],
});

const ENDS: Record<'differ' | 'mislead' | 'measure', (x: Scene) => Part> = {
  differ: (x) => ({
    ask: '(b) Explain in three points how productivity differs from production. (3 marks)',
    title: '(b) Production and productivity',
    points: [
      `**Amount against ratio.** Production is the amount made in a period, here ${x.output}. Productivity divides this amount by the input used for it, such as hours of work.`,
      '**They can move in different directions.** If a firm takes on half as many people again and makes only a fifth more, production rises and labour productivity falls. If it gives up its slowest work, the opposite can happen.',
      '**Different uses.** Production tells whether orders can be filled. Productivity tells how well people, material and machines are used, and so whether the firm can hold its costs down.',
    ],
    guide: ['Production as an amount, productivity as output for each unit of input', 'Both can move in different directions, with an example', 'What each of them is used for'],
  }),
  mislead: () => ({
    ask: '(b) The firm wants to measure only its sales in rupees for each worker. Name three weak points of this measure. (3 marks)',
    title: '(b) Sales for each worker',
    points: [
      '**Prices.** If selling prices rise, sales for each worker rise too, although nobody makes more. The output should be valued at the prices of a base year.',
      '**Bought work.** If the firm buys parts or services from others, fewer workers are needed for the same sales. Value added avoids this, as it takes off all that is bought.',
      '**Other inputs.** The gain may be paid for with more machines, energy or waste. So the firm should also look at material and capital, or at all inputs together.',
    ],
    guide: ['Rising prices look like higher output', 'Work bought from others is hidden', 'Material, energy and machines are left out'],
  }),
  measure: (x) => ({
    ask: '(b) How should the firm go about measuring its productivity? Give three rules. (3 marks)',
    title: '(b) Three rules for measuring',
    points: [
      `**Count the right output.** Only useful output counts, here ${x.output}. Different products are given weights, such as standard hours or the prices of a base year.`,
      '**Count inputs alike each time.** The same people and hours must be counted in each period. It should also be clear whether paid hours or worked hours are meant.',
      '**Compare and explain.** One figure says little. It is compared with a normal base year, with a standard or with similar firms. An index shows only that something has changed, and the reason must be looked for.',
    ],
    guide: ['Only useful output, with weights for different products', 'The same inputs counted in the same way each time', 'Comparison with a base year or a standard, and a look for the reason'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [sides(x), ENDS[rng.pick(['differ', 'mislead', 'measure'] as const)](x)];
  return {
    prompt: {
      text: `${x.firm} ${x.does}. A visitor writes down what can be seen in a week:\n- ${[x.people, x.material, x.machines, x.manage].map((t) => `${t.charAt(0).toUpperCase()}${t.slice(1)}.`).join('\n- ')}\n\n${a.ask}\n${b.ask}`,
    },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Say how each step changes output or input. The step alone earns only a part of the mark.',
      '“Work faster” is no step. Look for lost time, waste and idle machines.',
      'Other sensible steps for the same trouble are just as good.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && [x.forPeople, x.forMaterial, x.forMachines, x.forManage].every((t, i) => s.answer[0]?.text.split('\n')[i + 1]?.includes(t));
};

export const theoryUnit = unitsFor('T21')(3, 'Theory: four steps to higher productivity', 'One step each for people, material, machines and management of a firm, then three points on a second question', { build, verify });
