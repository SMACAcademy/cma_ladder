/** K20.d4: a case without figures. Four errors in a paper on a plan with two stages, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** 'a chain of eye clinics' */
  plan: string;
  /** 'one clinic in Salem' */
  first: string;
  /** 'twelve more clinics' */
  second: string;
  /** What the first stage shows. */
  shows: string;
  /** Money already spent, 'a study of the region' */
  spent: string;
  /** The way out after a poor first stage. */
  out: string;
  /** A rival's reaction. */
  rival: string;
}
const CASES: Case[] = [
  { firm: 'Drishti Eye Care', plan: 'a chain of eye clinics', first: 'one clinic in a small town', second: 'twelve more clinics', shows: 'how many patients come', spent: 'a study of the region', out: 'the clinic could be let to a dentist', rival: 'a large hospital may open its own eye wards' },
  { firm: 'Amrit Water Works', plan: 'bottled spring water', first: 'one small filling line', second: 'a plant with four lines', shows: 'whether shops order again', spent: 'the search for the spring', out: 'the line could be sold to a juice maker', rival: 'a known brand may lower its price' },
  { firm: 'Setu Ferries', plan: 'a ferry service between two islands', first: 'one hired boat', second: 'three boats of its own', shows: 'how many people travel in the rains', spent: 'the training of a crew', out: 'the hire could be ended after a month', rival: 'the bus company may offer a cheaper way over the bridge' },
  { firm: 'Shabd Audio', plan: 'audio books in five languages', first: 'twenty books in one language', second: 'five hundred books', shows: 'how many listeners pay after the first month', spent: 'a studio that cannot be used for anything else', out: 'the rights could be sold to a radio station', rival: 'a streaming service may add audio books' },
  { firm: 'Bhumi Organics', plan: 'compost from city waste', first: 'one plant for two wards', second: 'plants for the whole city', shows: 'how clean the waste is', spent: 'a trial with ten households', out: 'the machines could go back to the maker at half price', rival: 'the waste dealers may pay households for the best part of the waste' },
  { firm: 'Tarang Surf School', plan: 'surf schools along the coast', first: 'one school on one beach', second: 'schools on eight beaches', shows: 'whether guests come outside the holidays', spent: 'the permits for the first beach', out: 'the hut could be turned into a cafe', rival: 'hotels may hire their own teachers' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const errorsIn = (x: Case): Part => ({
  ask: '(a) The paper contains four errors of method. Name each one and say what should be done instead. (4 marks)',
  title: '(a) Four errors',
  points: [
    `**The first stage is judged alone.** It opens the way to ${x.second}. Its worth must include what the second stage adds in the good case. A small loss of the first stage can be the price of a valuable right.`,
    `**The later choice is averaged.** At the end of the first stage the firm will know ${x.shows}. Then it chooses. The better branch belongs at the square, for each result of the first stage. Only chance is averaged.`,
    `**Money already spent is charged.** The cost of ${x.spent} is gone whatever the firm does now. It is the same on all branches and does not belong on the tree.`,
    `**The way out is left out.** After a poor first stage ${x.out}. This belongs at the later square as a branch of its own. It makes the worst end milder and can raise the worth of the plan.`,
  ],
  guide: ['The first stage must be judged with the second one that it makes possible', 'At a square the firm chooses the better branch; it does not average', `Past cost of ${x.spent} does not belong on the tree`, `The way out must be a branch: ${x.out}`],
});

const SECOND: Record<'news' | 'limits' | 'secure', (x: Case) => Part> = {
  news: (x) => ({
    ask: '(b) A researcher offers a report on the market before the first stage. Name three things that decide whether it is worth its fee. (3 marks)',
    title: '(b) When a report is worth its fee',
    points: [
      `**Can it change the choice?** If the firm would begin with ${x.first} after a good and after a poor report, the report is worth nothing.`,
      '**What would sure news be worth?** This is the ceiling. If the fee is higher, the offer can be refused at once, without any further sums.',
      `**How often was it right?** Its record in good and in poor markets is needed. And the first stage itself also shows ${x.shows}. A report that tells the same earlier is worth only what is saved by knowing it sooner.`,
    ],
    guide: ['A report must be able to change the choice', 'Its fee must be below the worth of sure news', 'Its record, and what the first stage would show anyway'],
  }),
  limits: (x) => ({
    ask: '(b) After the errors are corrected, the tree advises the plan. Give three limits of this advice that the board should know. (3 marks)',
    title: '(b) Limits of the advice',
    points: [
      '**The chances are judgements.** The board should be shown at which chance the first step would change. If the estimate lies near this point, the lead means little.',
      `**Others react.** Here ${x.rival}. How likely this is may depend on what the firm does. A simple circle with a fixed chance does not show it.`,
      '**The average hides the ends.** The board should see the list of all ends with their chances. If the firm could not survive the worst one, a plan with a lower average may be the right one.',
    ],
    guide: ['Chances are judgements; show the turning point', `Rivals react: ${x.rival}`, 'Show all ends with their chances, above all the worst one'],
  }),
  secure: (x) => ({
    ask: '(b) The worth of the plan rests on what the firm can still decide after the first stage. Suggest three steps, to be taken now, that keep this freedom. (3 marks)',
    title: '(b) Keeping the freedom to decide',
    points: [
      `**Fix the right to grow.** Sites, permits or supplies for ${x.second} should be reserved now, for a small fee. Otherwise others may hold them when the firm wants to grow.`,
      `**Fix the way out.** Today ${x.out}. A written promise is worth more than a hope, since such offers vanish just when business is poor.`,
      `**Fix the sign that decides.** The board should write down now which result of the first stage means “grow” and which means “stop”. Later it is hard to give up a plan that people have grown fond of.`,
    ],
    guide: [`Reserve what is needed for ${x.second}`, 'Written promise for the way out', 'Results that mean grow or stop, agreed beforehand'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [errorsIn(x), SECOND[rng.pick(['news', 'limits', 'secure'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan}. It would begin with ${x.first}. After a year it would know ${x.shows}, and could then go on to ${x.second}. If things go badly, ${x.out}. It is also known that ${x.rival}.\n\nThe finance team has written this for the board:\n“We have looked at the first stage by itself. It makes a small loss, so it should not be started. For the second stage we do not know yet whether we will grow. So we have put down the average of growing and not growing. We have also charged the plan with the cost of ${x.spent}, a bill that was paid last year. If the first stage goes badly, we lose all that was put in.”\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Read the note of the finance team sentence by sentence. Each error sits in a sentence of its own.',
      'Say what is wrong and what should be done instead. Half an answer earns half the marks.',
      'Use the case: what will be known after the first stage, and what can still be done then?',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.spent, x.out, x.second, x.shows].every((w) => text.includes(w));
}

export const theoryUnit = unitsFor('K20')(4, 'Case: a paper with four errors', 'Errors of method in a plan with two stages, then reports, limits of a tree, or keeping the freedom to decide', { build, verify });
