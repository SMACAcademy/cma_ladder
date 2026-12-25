/** T19.d4: theory. The four steps of balancing a line for a given product, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  goods: string;
  /** Tasks and their order. */
  tasks: string;
  demand: string;
  long: string;
  free: string;
}
const SCENES: Scene[] = [
  { firm: 'Ekta Pressure Cookers', goods: 'pressure cookers', tasks: 'the handle is screwed on after the pot is polished, and the lid is tested last', demand: 'the orders of the dealers for a day', long: 'polishing the pot', free: 'folding the box can be done at any point before packing' },
  { firm: 'Rangoli Bicycles', goods: 'children’s bicycles', tasks: 'the wheels go in after the fork, and the brakes are set after the wheels', demand: 'the orders of the school season for a day', long: 'setting the brakes', free: 'the bell can be fitted at any point after the handlebar' },
  { firm: 'Samvad Telephones', goods: 'desk telephones', tasks: 'the board goes in before the keypad, and the case is closed after both', demand: 'the units promised to an office supplier for a day', long: 'soldering the board', free: 'the label can be stuck on at any point after the case' },
  { firm: 'Shyamala Lunch Boxes', goods: 'steel lunch boxes', tasks: 'the clips are fixed after the rim is pressed, and the set is stacked at the end', demand: 'the wholesale orders for a day', long: 'pressing the rim', free: 'the name plate can be fixed at any point after pressing' },
  { firm: 'Tejas Helmets', goods: 'helmets', tasks: 'the lining is glued in after painting, and the strap is fixed after the lining', demand: 'the orders of the shops for a day', long: 'painting the shell', free: 'the visor can be fitted at any point after painting' },
];

const steps = (x: Scene): Part => ({
  ask: '(a) Explain in four steps how the line is balanced, and apply each step to the firm. (4 marks)',
  title: '(a) Four steps of line balancing',
  points: [
    `**List the tasks.** Split the work into tasks, time each one, and note which must wait for others. Here ${x.tasks}, while ${x.free}.`,
    `**Find the cycle time.** Divide the working time of a day, without breaks, by the units wanted. The units follow from ${x.demand}.`,
    '**Find the lowest number of stations.** Divide the time of all tasks by the cycle time and round up. This is a limit, not yet a plan.',
    `**Place the tasks and judge the plan.** Fill station after station by a rule, such as the longest task first, without breaking the order. Then work out the efficiency and try to improve the plan. For ${x.goods}, the free tasks can fill gaps.`,
  ],
  guide: ['Tasks, times and order, with an example from the firm', 'Cycle time from working time and the units wanted', 'Lowest number of stations: all task times ÷ cycle time, rounded up', 'Placing by a rule within the order, then efficiency and improvement'],
});

const ENDS: Record<'long' | 'people' | 'terms', (x: Scene) => Part> = {
  long: (x) => ({
    ask: '(b) One task takes longer than the cycle time: LONG. Name three ways out. (3 marks)',
    title: '(b) A task longer than the cycle time',
    points: [
      `**Places side by side.** Two or more workers do the task, each on a unit of their own. With two places for ${x.long}, a unit is ready in half the time.`,
      '**A split.** The task is cut into two smaller ones at two stations, if the work allows a break in the middle.',
      '**A faster method.** A better tool, a trained worker or parts that come ready-made bring the time below the cycle.',
    ],
    guide: ['Places side by side, each with its own unit', 'The task is divided between two stations', 'Better tools, training or ready-made parts'],
  }),
  people: (x) => ({
    ask: '(b) A line with very short tasks can reach a high efficiency. Name three drawbacks that this figure does not show. (3 marks)',
    title: '(b) What the efficiency does not show',
    points: [
      '**Tired and bored workers.** The same small task hundreds of times a day wears people out. Mistakes and absence grow. Changing places helps.',
      '**One failure stops all.** The stations hang together. If one worker or tool fails, those behind have no work, and those before cannot pass theirs on.',
      `**Little room for change.** The line is made for one product. If ${x.firm} changes its ${x.goods} or the demand moves, all tasks must be placed anew.`,
    ],
    guide: ['Dull, repeated work with its mistakes and absence', 'A failure at one station stops the line', 'The line is hard to change for other products or demand'],
  }),
  terms: () => ({
    ask: '(b) Explain idle time, balance delay and the slowest station, and how they are linked. (3 marks)',
    title: '(b) Three linked ideas',
    points: [
      '**Slowest station.** The station with the most work on a unit sets the pace. No unit can leave the line more often than it leaves this station.',
      '**Idle time.** Every quicker station waits for the slowest one in each cycle. Its idle time is the cycle time less its own work, and it is paid.',
      '**Balance delay.** It is the idle time of all stations as a share of all station time. Less work at the slowest station shortens the cycle, and with it the idle time of the others.',
    ],
    guide: ['The slowest station sets the pace', 'Idle time is cycle time less the work of a station', 'Balance delay is the share of idle time, and falls if the slowest station is relieved'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [steps(x), ENDS[rng.pick(['long', 'people', 'terms'] as const)](x)];
  return {
    prompt: { text: `${x.firm} wants to make its ${x.goods} on an assembly line. Until now, each worker has built whole units alone.\n\n${a.ask}\n${b.ask.replace('LONG', x.long)}` },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Apply the steps to the product. Name a task that must wait and one that is free.',
      'Do not mix up the cycle time with the time of all tasks. One is the pace of the line, the other the work on a unit.',
      'Balancing means equal time at the stations, not an equal number of tasks.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && !s.prompt.text.includes('LONG') && [x.tasks, x.free, x.demand].every((t) => s.answer[0]?.text.includes(t));
};

export const theoryUnit = unitsFor('T19')(4, 'Theory: how a line is balanced', 'Four steps applied to a product, then three points on a second question', { build, verify });
