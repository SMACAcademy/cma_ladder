/** C52.d4: theory. How a decision tree is drawn and worked out in four points, then one of three shorter questions in three. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  /** What the firm may do: "open a cooking school". */
  plan: string;
  /** The trial that is possible first, with its article. */
  trial: string;
  /** What the firm cannot control. */
  event: string;
  /** Something that matters and has no figure. */
  soft: string;
}

const SCENES: Scene[] = [
  { firm: 'Annapurna Kitchens', plan: 'open a cooking school', trial: 'a weekend course', event: 'the number of learners', soft: 'the good name of its restaurant' },
  { firm: 'Vayu Drones', plan: 'sell drones to farmers', trial: 'a trial season in one district', event: 'the new rules for flying', soft: 'the safety of people in the fields' },
  { firm: 'Kaveri Ferries', plan: 'start a night ferry', trial: 'ten trial trips', event: 'the height of the river', soft: 'the health of its crew' },
  { firm: 'Shilpa Handlooms', plan: 'open a shop in Singapore', trial: 'a stall at a fair there', event: 'the exchange rate', soft: 'the trust of its weavers' },
  { firm: 'Dhanvantari Herbs', plan: 'build a factory for herbal soap', trial: 'a small batch made by another firm', event: 'the price of coconut oil', soft: 'the smell that neighbours would have to bear' },
  { firm: 'Akashganga Telescopes', plan: 'build telescopes for schools', trial: 'an order from five schools', event: 'the budget of the state for schools', soft: 'the pride of its craftsmen' },
  { firm: 'Panchvati Resorts', plan: 'build tree houses', trial: 'one tree house for a season', event: 'the number of dry weekends', soft: 'the peace of the forest' },
  { firm: 'Saraswati Prints', plan: 'print comics in six languages', trial: 'one issue in two languages', event: 'the taste of young readers', soft: 'its name as a printer of school books' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const draw = (x: Scene): Part => ({
  ask: '(a) Explain in four points how the firm should draw a decision tree and work it out. (4 marks)',
  title: '(a) Drawing and working out the tree',
  points: [
    `**Points and branches.** Decisions of the firm are drawn as squares, events outside its control as circles. The first square has a branch for each choice: ${x.plan}, begin with ${x.trial}, or do nothing. A circle follows for what the firm cannot control, here ${x.event}.`,
    '**Order.** The tree runs from left to right in the order of time. If the firm can decide again once a result is known, a second square is drawn after the circle.',
    '**Figures.** Each branch of a circle gets its probability, and those of one circle add up to 1. Costs are written on the branches where they are paid, payoffs at the ends.',
    '**Working back.** Values are found from right to left. A circle is worth the average of its branches, weighed by probability. A square is worth its best branch, and the others are crossed out. The plan is what remains.',
  ],
  guide: ['Squares for decisions, circles for events, and a branch for each choice, doing nothing included', 'Left to right in the order of time, with a later square where the firm decides again', 'Probabilities that add up to 1 at each circle, costs on branches, payoffs at the ends', 'Working back: weighted average at circles, best branch at squares'],
});

const ENDS: Record<'gains' | 'limits' | 'trial', (x: Scene) => Part> = {
  gains: (x) => ({
    ask: '(b) State three advantages of a decision tree over a payoff table in this case. (3 marks)',
    title: '(b) Advantages over a payoff table',
    points: [
      `**Later decisions.** A table shows one choice made once. The tree can show that ${x.firm} decides again after ${x.trial}.`,
      '**Chains of events.** Where one uncertain event follows another, the tree shows each path with its own probability. A table would need a column for every combination.',
      '**A clear picture.** Everyone in the firm can see the choices, the events, their order and the figures behind them, and can object to a guess before money is spent.',
    ],
    guide: ['Shows decisions that follow later', 'Shows one event after another, with the probability of each path', 'Makes choices, order and assumptions plain to everybody'],
  }),
  limits: (x) => ({
    ask: '(b) State three limits of the tree that the firm should keep in mind. (3 marks)',
    title: '(b) Limits of the tree',
    points: [
      `**Guessed probabilities.** Nobody knows for certain how ${x.event} will turn out. The firm should test how far a probability may change before another branch becomes better.`,
      '**An average hides risk.** The branch with the highest expected value may also carry the largest loss. The firm meets one end, not the average.',
      `**What has no figure or date.** The tree does not show ${x.soft}. Money of later years also has to be brought to today’s value first.`,
    ],
    guide: ['Probabilities are estimates and should be varied', 'Expected value hides the spread of results and the worst loss', 'Matters without a figure, or the time value of money, are left out'],
  }),
  trial: (x) => ({
    ask: `(b) “We should always begin with ${x.trial}, since more information cannot do harm.” Comment in three points. (3 marks)`,
    title: '(b) Is a trial always right?',
    points: [
      `**Its worth.** ${x.trial.charAt(0).toUpperCase()}${x.trial.slice(1)} is worth the rise in expected value that it brings. This is found by comparing the best plan with a free trial and the best plan without one.`,
      '**No change, no worth.** If the firm would do the same after a good and after a bad result, the trial is worth nothing, however interesting it may be.',
      '**Its price.** The trial costs money and time. While the firm waits, a rival may come first. And its result can be wrong, so it is worth less than a perfect forecast.',
    ],
    guide: ['Worth of the trial: difference between the best plans with and without it', 'Worthless if no result would change the decision', 'Costs money and time, or its result may be wrong'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = draw(x);
  const b = ENDS[rng.pick(['gains', 'limits', 'trial'] as const)](x);
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: { text: `${x.firm} wants to ${x.plan}. The result depends above all on ${x.event}. The firm could begin with ${x.trial} and decide afterwards. A director suggests a decision tree.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Say which symbol stands for what. Many answers only write “points”.',
      'The tree is **drawn** from left to right, but **worked out** from right to left.',
      'Link your points to the firm in the question: name its choices and its uncertain event.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && text.includes(x.event) && text.includes(x.plan);
}

export const theoryUnit = unitsFor('C52')(4, 'Theory: a tree for a new plan', 'How to draw and work out a tree, then three points on its use', { build, verify });
