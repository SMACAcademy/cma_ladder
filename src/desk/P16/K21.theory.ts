/** K21.d4: a case without figures. The three analyses of activity based management in one firm, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  /** What the firm does, and its trouble. */
  story: string;
  activity: string;
  /** The cause that nobody has looked for. */
  cause: string;
  cure: string;
  useful: string;
  useless: string;
  cost: string;
  time: string;
  quality: string;
  /** How customers or products differ. */
  uneven: string;
  /** A cost or habit left from former days. */
  legacy: string;
}
const CASES: Case[] = [
  { firm: 'Saraswati Diagnostics', story: 'runs a laboratory for 90 clinics. Its overhead has doubled in three years, and one test in twelve has to be done again.', activity: 'repeat tests', cause: 'samples arrive with labels written by hand, which are often mixed up', cure: 'printed labels at the clinics', useful: 'the first test and the report to the doctor', useless: 'the second test, the search for samples and the calls to clinics', cost: 'cost for each finished report', time: 'hours from sample to report', quality: 'share of tests right at the first try', uneven: 'some clinics send large boxes once a day, and others send single samples by messenger', legacy: 'a paper copy of each report that a former partner once asked for' },
  { firm: 'Kaveri Garments', story: 'makes shirts for large shops and for 200 small ones. Its cutting room is always busy, yet orders leave late.', activity: 'changes of pattern at the cutting tables', cause: 'the sales office passes on orders in the order in which the calls come in', cure: 'a weekly plan that puts like patterns together', useful: 'cutting and sewing', useless: 'changing patterns twice a day, and moving cloth to and fro', cost: 'cost for each change of pattern', time: 'minutes for each change', quality: 'metres of cloth spoilt after a change', uneven: 'large shops order 5,000 shirts of a kind, and small ones 20', legacy: 'a second count of all cloth that was brought in after a theft twenty years ago' },
  { firm: 'Himgiri Insurance', story: 'settles claims for cars and houses. Each claim passes through nine hands, and customers call to ask where it is.', activity: 'calls about open claims', cause: 'the claim form does not say which papers are needed, so files wait for them', cure: 'a form that lists the papers for each kind of claim', useful: 'judging the claim and paying it', useless: 'passing the file on, asking for papers and answering calls about delays', cost: 'cost for each claim settled', time: 'days from claim to payment', quality: 'share of claims settled without a second letter', uneven: 'a broken window takes minutes, and a burnt house takes weeks', legacy: 'a third signature that dates from a time of paper cheques' },
  { firm: 'Nilgiri Tools', story: 'makes 400 kinds of drills and blades. The store is full, and still parts are missing every week.', activity: 'moves and searches in the store', cause: 'nobody was ever shown how to report parts that no longer sell', cure: 'training, and a monthly list of slow parts', useful: 'grinding, hardening and packing', useless: 'moving old parts aside, searching and counting again', cost: 'cost for each part handed out', time: 'minutes from request to part', quality: 'share of requests met at the first try', uneven: 'some drills are made in thousands every week, and some blades ten at a time', legacy: 'spare parts kept for machines that were sold long ago' },
  { firm: 'Mandovi Resorts', story: 'has three hotels by the sea. Guests like the rooms and complain about the wait at the desk in the morning.', activity: 'searches for missing bills at check-out', cause: 'the restaurant sends its bills to the desk only once a day', cure: 'booking each bill to the room at once', useful: 'greeting guests, cleaning rooms and serving meals', useless: 'looking for bills, correcting them and calming guests', cost: 'cost for each check-out', time: 'minutes that a guest waits', quality: 'share of bills without a correction', uneven: 'families stay for two weeks, and business guests for one night', legacy: 'a guest book kept by hand beside the computer' },
  { firm: 'Tapti Transport', story: 'carries goods for shops in four states. Diesel is well under control, but the cost of its offices grows every year.', activity: 'second trips to the same shop', cause: 'nobody asks the shops when somebody is there to take the goods', cure: 'an agreed hour for each shop', useful: 'loading, driving and handing over', useless: 'the second trip, the storage overnight and the calls to shops', cost: 'cost for each delivery made', time: 'hours from order to delivery', quality: 'share of deliveries made at the first try', uneven: 'some shops take full lorries, and others two boxes at a time', legacy: 'a stamped paper for each border that has not been asked for in years' },
  { firm: 'Vaigai Pumps', story: 'builds pumps to order. Every third order is changed after work has begun, and the drawing office works at weekends.', activity: 'changes to drawings', cause: 'the sales people promise a pump before they ask about pipes and power on the site', cure: 'a list of questions to be settled before an order is signed', useful: 'design, casting and testing', useless: 'drawing again, stopping work and ordering new parts in a hurry', cost: 'cost for each order drawn', time: 'days from order to final drawing', quality: 'changes for each order after the start', uneven: 'some buyers take the pump from the list, and others want each bolt their own way', legacy: 'a monthly report that no reader has opened for years' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const analyses = (x: Case): Part => ({
  ask: '(a) Explain the three analyses of activity based management with examples from this firm, and say what must follow so that the firm really saves money. (4 marks)',
  title: '(a) Three analyses, and what must follow',
  points: [
    `**Cost driver analysis** asks why the work arises. Behind the ${x.activity} stands one cause: ${x.cause}. The cure is ${x.cure}. To do the same work faster would leave the cause in place.`,
    `**Activity analysis** lists all steps and asks who would miss them. The customer pays for ${x.useful}. ${x.useless.charAt(0).toUpperCase()}${x.useless.slice(1)} add no value and should be stopped or cut down.`,
    `**Performance analysis** measures how well the work is done, in cost, time and quality: here ${x.cost}, ${x.time} and ${x.quality}. One measure alone can be met at the expense of the others.`,
    '**What must follow.** When needless work ends, the people are still paid. The firm saves money only if their time is used for other work, or if vacant posts are not filled. The plan has to name this use, and a person who answers for it.',
  ],
  guide: [`Cost driver analysis: the cause behind the ${x.activity}`, 'Activity analysis: useful and needless steps of this firm', 'Performance analysis: a measure each for cost, time and quality', 'Freed time has to be used, or nothing is saved'],
});

const SECOND: Record<'worth' | 'care' | 'costs', (x: Case) => Part> = {
  worth: (x) => ({
    ask: '(b) The firm now spreads its overhead at one rate. Give three reasons for or against bringing in activity based costing here. (3 marks)',
    title: '(b) Is the method worth its price here?',
    points: [
      `**Uneven use speaks for it.** Here ${x.uneven}. One rate charges them alike, so the easy ones pay for the hard ones.`,
      '**Decisions hang on it.** With better costs the firm can set prices, minimum orders or terms that fit the work caused. If nothing would be decided otherwise, the study would be wasted.',
      '**Its price speaks for a small start.** Staff must record what they do, and the rates need care each year. A few pools for the largest activities give most of the gain.',
    ],
    guide: ['Uneven use of overhead, shown from the case', 'Decisions that would change with better costs', 'Cost of the system, and so a few large pools first'],
  }),
  care: () => ({
    ask: '(b) The staff fear for their posts and hide what they know. State three steps by which the managers can make the study a success. (3 marks)',
    title: '(b) Steps for the managers',
    points: [
      '**Say what will happen to people.** The managers should promise other work or training in place of dismissal, and keep the promise. Then staff will name needless steps.',
      '**Lead from the top.** The study asks several departments to change at once. That needs a director who gives time, settles disputes and uses the results.',
      '**Change what is measured.** If heads are still praised for busy people, they will keep needless work. Their goals should follow the new measures of cost, time and quality.',
    ],
    guide: ['Security for the staff, so that they speak openly', 'Clear support of the top managers', 'Measures and rewards that fit the new aims'],
  }),
  costs: (x) => ({
    ask: '(b) Explain intrinsic cost, legacy cost and the cost of unused capacity. Give an example of each for this firm. (3 marks)',
    title: '(b) Three kinds of cost',
    points: [
      `**Intrinsic cost** is the normal cost of the work at normal capacity. Here it is the cost of ${x.useful}, done with normal care.`,
      `**Legacy cost** comes from inherited rules and habits and adds no value. An example is ${x.legacy}. It can be ended by a decision.`,
      `**Cost of unused capacity** is paid for people or equipment that have no work. It will show up here as soon as ${x.cure} ${/^(training|printed)/.test(x.cure) ? 'have' : 'has'} taken effect: the time that is won is empty until it gets a new use.`,
    ],
    guide: ['Intrinsic cost, with an example from the firm', 'Legacy cost, with an example from the firm', 'Unused capacity, with an example from the firm'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [analyses(x), SECOND[rng.pick(['worth', 'care', 'costs'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} ${x.story} An adviser has looked at the ${x.activity} and found that ${x.cause}. Two more things came up: ${x.uneven}, and the firm still keeps ${x.legacy}. The board wants to cut every department by 10%. The finance head would rather work with activities.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Keep the three analyses apart: why the work arises, what it is good for, and how well it is done.',
      'Use the facts of the case in each point. General sentences earn little.',
      'Do not write that costs fall by themselves once the needless work has stopped.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.cause, x.cure, x.useful, x.cost, x.time, x.quality].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('K21')(4, 'Case: cut everywhere, or look for causes?', 'The three analyses of activity based management in one firm, then whether the method pays, how to win the staff, or three kinds of cost', { build, verify });
