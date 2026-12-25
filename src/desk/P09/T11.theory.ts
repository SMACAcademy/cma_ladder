/** T11.d1: theory. The steps of a method study for a given job, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  /** 'the packing of glass jars' */
  job: string;
  seen: string;
  chart: string;
  asks: string;
  better: string;
  start: string;
  keep: string;
  rest: string;
}
const SCENES: Scene[] = [
  { firm: 'Malathi Pickles', job: 'the packing of glass jars', seen: 'Packers walk to a corner for each box, turn every jar twice and pass it on to a table where the label is checked.', chart: 'a flow process chart follows one jar and shows each walk and each wait beside the table', asks: 'why is the label checked at another table, and why does the packer fetch each box alone', better: 'folded boxes lie within reach, and the packer checks the label while turning the jar once', start: 'the tables are moved over a weekend, and the packers practise for two days', keep: 'after three months, the foreman checks whether boxes are still kept within reach', rest: 'standing at a table all day' },
  { firm: 'Jhelum Cycles', job: 'the fitting of saddles', seen: 'Fitters kneel on the floor, look for bolts in a sack and carry each finished cycle to the gate.', chart: 'a two-handed chart shows that the left hand mostly holds the saddle, and a flow chart shows the carrying', asks: 'why is the work done on the floor, and why does a fitter carry the cycles', better: 'a stand holds the cycle at waist height, bolts lie in a tray, and a helper wheels six cycles away at a time', start: 'one stand is tried out first, and then all fitters are trained at it', keep: 'each half-year, the written method is compared with what is done', rest: 'work with bent back and heavy frames' },
  { firm: 'Anupama Clinic', job: 'the registration of patients', seen: 'A patient fills in a form, waits, gives the same facts to a clerk who types them, and waits again for a file from the cellar.', chart: 'a flow process chart follows one patient and shows two waits and one double entry', asks: 'why are the same facts written twice, and why does the file lie in the cellar', better: 'the clerk types the facts straight away, and files of the day are brought up in the evening before', start: 'the new way begins at one desk, with a nurse at hand for questions', keep: 'every quarter, the waits of ten patients are timed again', rest: 'long hours at a screen among many people' },
  { firm: 'Trishul Castings', job: 'the cleaning of iron castings', seen: 'Castings are stacked beside the furnace, stacked again beside the brushes and lifted by hand four times.', chart: 'a flow process chart shows four liftings and two stacks for one operation', asks: 'what are the two stacks for, and why is each casting lifted by hand', better: 'a roller table leads from the furnace to the brushes, so that there is one lifting and no stack', start: 'the table is built in during the yearly shutdown, and both shifts are shown how to use it', keep: 'the foreman checks each month that nothing is stacked on the floor again', rest: 'heat, dust and heavy loads' },
  { firm: 'Champa Weaves', job: 'the folding of saris', seen: 'Two people fold each sari, walk round the table, and carry single saris to the store.', chart: 'a string diagram shows the walks, and a chart of both people shows how often one waits for the other', asks: 'why are two people needed, and why do they walk while the cloth lies still', better: 'one person folds over a board on a turning table, and saris go to the store twenty at a time', start: 'the board is tried out for a week, and the best folder trains the others', keep: 'new helpers are shown the written method, and it is reviewed after each season', rest: 'standing work that calls for care' },
];

const steps = (x: Scene): Part => ({
  ask: '(a) Describe how you would study and improve this method, from recording it to keeping the new one in use. Use what the firm does today. (4 marks)',
  title: '(a) The method study',
  points: [
    `**Record.** The present method is watched at the place of work and charted as it really is. Here ${x.chart}.`,
    `**Examine.** Each step is questioned: its purpose first, then place, order, person and means. Here: ${x.asks}?`,
    `**Develop.** Steps are eliminated, combined, rearranged or simplified. Here ${x.better}.`,
    `**Install and maintain.** The new method is agreed on, taught and written down as standard practice: ${x.start}. Later, ${x.keep}.`,
  ],
  guide: ['Recording the present method with a fitting chart', 'Questions on purpose, place, order, person and means, applied to this job', 'A better method, by leaving out, joining, moving or easing steps', 'Bringing it in and keeping it in use, with one example of each'],
});

const ENDS: Record<'time' | 'choice' | 'sampling', (x: Scene) => Part> = {
  time: (x) => ({
    ask: '(b) The new method is in use, and a standard time is wanted. Explain rating, allowances and the order in which they are used. (3 marks)',
    title: '(b) From the watch to the standard time',
    points: [
      '**Rating.** A trained observer compares the pace of the worker with a normal pace of 100%. Observed time × rating = normal time. A quick worker has a rating above 100%, so normal time is longer than observed time.',
      `**Allowances.** Nobody can work all day without a break. Time is added for rest, personal needs and small delays. Here the strain comes from ${x.rest}.`,
      '**Order.** First the rating, then the allowance: normal time + allowance = standard time. Long stops, for example through a power cut, are not in it. They are recorded as idle time.',
    ],
    guide: ['Rating: pace against normal, and observed time × rating', 'Allowances: rest, personal needs and small delays, fitting this work', 'Rating before allowance, and long stops kept out'],
  }),
  choice: (x) => ({
    ask: '(b) Why should the method be studied before the time is measured, and what must be settled before the watch is used? Give three points. (3 marks)',
    title: '(b) Method before time',
    points: [
      `**A time belongs to one method.** If ${x.job} is timed today and improved next month, the time is of no use any more.`,
      '**Conditions must be standard.** Tools, materials, workplace and order of steps are fixed first. Otherwise nobody can tell why the readings differ.',
      '**The right person is timed openly.** A trained worker with a steady pace is chosen, and workers and foreman know about the study. Then the time will be accepted.',
    ],
    guide: ['Time valid for one method only', 'Tools, materials, place and order fixed before timing', 'Trained worker, and an open study'],
  }),
  sampling: (x) => ({
    ask: '(b) The manager also wants to know how much of the day is lost by waiting. Explain work sampling and how it differs from a time study. (3 marks)',
    title: '(b) Work sampling',
    points: [
      `**How it works.** At moments picked at random, an observer notes what each person is doing. The share of looks is taken for the share of time. At ${x.firm}, “waiting” would be one line of the list.`,
      '**What it needs.** The moments must be random, or a daily habit such as the tea break is seen too often. And there must be enough looks: half the error needs four times as many.',
      '**The difference.** A time study measures a short, repeated job element by element, with a watch and a rating. Work sampling suits long and irregular work of many people, and gives shares with an error of chance.',
    ],
    guide: ['Looks at random moments, and shares taken for time', 'Randomness and a sufficient number of looks', 'Compared with the time study: kind of work, tool and result'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = steps(x);
  const b = ENDS[rng.pick(['time', 'choice', 'sampling'] as const)](x);
  return {
    prompt: { text: `${x.firm} wants to improve ${x.job}. ${x.seen}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other sensible improvements earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Do not stop at the names of the steps. Say what is done at each of them in this firm.',
      'Ask first whether a step is needed at all, and only then how to do it faster.',
      'A method that is not taught, written down and checked is soon forgotten.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} wants to improve ${v.job}.`));
  return x !== undefined && sevenPoints(s) && s.answer[0]?.text.includes(x.better) === true;
};

export const theoryUnit = unitsFor('T11')(1, 'Theory: a better method for a given job', 'The steps of a method study applied to a firm, then three points on time study or work sampling', { build, verify });
