/** C43.d4: theory. One decision behind several variances, rules for choosing what to look into, and the limits of a variance. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const FIRMS = ['Kesari Foods', 'Malwa Garments', 'Sahyadri Furniture', 'Narmada Coolers', 'Tapti Castings', 'Vaigai Umbrellas', 'Ganga Woollens', 'Kaveri Papers'] as const;

interface Story { text: string; name: string; helps: string; hurts: string; who: string; lines: readonly [string, string] }
const STORIES: readonly Story[] = [
  {
    text: 'The buyer took a cheaper grade of material. Much of it was wasted, and work on it was slow.',
    name: 'the cheaper material',
    helps: 'The material price variance is favourable, because each kilogram cost less than the standard.',
    hurts: 'Material usage is adverse through the waste. Labour efficiency and the efficiency variances of variable and fixed overheads are adverse through the slow work. If more hours were worked for the same output, the capacity variance gains what fixed overhead efficiency loses.',
    who: 'The buyer should explain all of them, although most stand in the report of the works.',
    lines: ['Favourable material price variance', 'Adverse usage and adverse efficiency of labour and overheads'],
  },
  {
    text: 'To save wages, beginners took the place of skilled workers. They needed more time and spoiled some material.',
    name: 'the use of beginners',
    helps: 'The labour rate variance is favourable, because beginners are paid less an hour.',
    hurts: 'Labour efficiency and the efficiency variances of the overheads are adverse through the extra hours. Material usage is adverse through the spoiled material. If more hours were worked for the same output, the capacity variance gains what fixed overhead efficiency loses.',
    who: 'Whoever placed the workers should explain all of them, and not the beginners.',
    lines: ['Favourable labour rate variance', 'Adverse efficiency of labour and overheads, and adverse usage'],
  },
  {
    text: 'The works manager put off the repair of the machines. Later they ran slowly and stood still for several days.',
    name: 'the delay of the repairs',
    helps: 'The overhead expenditure variance is favourable at first, because less was spent on repairs.',
    hurts: 'Labour and overhead efficiency are adverse through the slow machines, and the fixed overhead capacity variance is adverse through the days on which they stood still.',
    who: 'The works manager should explain all of them. The saving was only a cost put off.',
    lines: ['Favourable overhead expenditure variance', 'Adverse efficiency and adverse capacity variances'],
  },
  {
    text: 'The sales manager cut the price to win more orders. More units were sold, and the plant was used for more hours than planned.',
    name: 'the cut in price',
    helps: 'The sales margin volume variance is favourable, and so is the fixed overhead capacity variance, because more units were made in more hours.',
    hurts: 'The sales price variance is adverse on every unit sold, also on those that would have been sold at the old price.',
    who: 'The sales manager should explain all of them, including the good capacity variance of the works.',
    lines: ['Favourable sales volume and capacity variances', 'Adverse sales price variance on all units sold'],
  },
];

interface Rule { text: string; guide: string }
const RULES: readonly Rule[] = [
  { text: '**Size.** A limit in rupees and in per cent keeps small differences off the desk. Both are needed, because a small percentage of a large cost may be a large sum.', guide: 'Size, with a limit in rupees, in per cent or both' },
  { text: '**Trend.** A small variance that grows every month points to a cause that will not go away by itself, so it should be looked into before it passes the limit.', guide: 'Trend, with a variance that grows from month to month' },
  { text: '**Control.** If nobody in the firm can change the cause, such as a new tax, the standard should be revised and no time spent on the variance.', guide: 'Control, or whether anyone in the firm can change the cause' },
  { text: '**Cost and benefit.** The expected saving, with its chance, should be larger than the cost of looking into the variance and of putting things right.', guide: 'Cost of looking against the expected saving' },
  { text: '**Both directions.** A large favourable variance is looked into as well. The standard may be too loose, or quality may have been cut.', guide: 'Large favourable variances looked into as well' },
];

type End = { ask: string; title: string; points: readonly [string, string]; guide: readonly [string, string] };
const ENDS: readonly End[] = [
  {
    ask: '(c) “Total variances were nil this month, so there is nothing to discuss.” Give two reasons against this view. (2 marks)',
    title: '(c) A total of nil',
    points: ['A large favourable and a large adverse variance may cancel. Both causes are at work and may not cancel next month.', 'Different people answer for them. A good result in one department does not excuse a loss in another.'],
    guide: ['Large variances may cancel in the total', 'Each has its own cause and its own person to ask'],
  },
  {
    ask: '(c) Give two reasons why a variance may appear although everybody worked as well as expected. (2 marks)',
    title: '(c) A variance without a fault',
    points: ['The standard may be wrong or out of date: prices, wages or methods have changed since it was set.', 'A standard is an average. Some swing around it is due to chance and needs no action.'],
    guide: ['A wrong or outdated standard', 'Chance: normal swings around an average'],
  },
  {
    ask: '(c) Why should sales variances in a statement of profit be worked by margin and not by value? Give two points. (2 marks)',
    title: '(c) Margin and not value',
    points: ['The statement explains a change in profit. A unit that is not sold loses its margin, but its cost is saved.', 'By value, the variances add up to the change in turnover, so the statement would not end at the actual profit.'],
    guide: ['A lost unit loses its margin, not its price', 'Value variances explain turnover and would not reach the actual profit'],
  },
];

function build(rng: Rng): DeskSheet {
  const story = rng.pick(STORIES);
  const rules = rng.shuffle([...RULES]).slice(0, 3);
  const end = rng.pick(ENDS);
  return {
    prompt: {
      text: `The directors of ${rng.pick(FIRMS)} receive a list of all variances each month. In the last month this happened: ${story.text}\n\n(a) Which variances does this event touch, and in which direction? Who should explain them? (2 marks)\n(b) State and explain three rules by which the directors can choose the variances that should be looked into. (3 marks)\n${end.ask}`,
    },
    conventions: ['Absorption costing is used. Overheads are absorbed on labour hours.', 'Give each point one to three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) One event, several variances**', story.helps, story.hurts, `${story.who} The variances should be judged together, by the net effect of ${story.name}.`].join('\n') },
      { text: ['**(b) Three rules**', ...rules.map((r, i) => `${i + 1}. ${r.text}`), `Another sound rule counts as well: ${RULES.filter((r) => !rules.includes(r)).map((r) => /^\*\*([^.]+)\./.exec(r.text)![1]!.toLowerCase()).join(', or ')}.`].join('\n') },
      { text: [`**${end.title}**`, ...end.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      step(0.5, `Part (a): ${story.lines[0]}`),
      step(1, `Part (a): ${story.lines[1]}`),
      step(0.5, 'Part (a): the person whose decision caused them all'),
      ...rules.map((r) => step(1, `Part (b): ${r.guide}, or another sound rule`)),
      ...end.guide.map((g) => step(1, `Part (c): ${g}`)),
    ],
    watch: [
      'Name each variance in full, with its direction. “Costs went up” earns little.',
      'Follow the extra hours into the overheads. They are easily forgotten.',
      'In (b), explain each rule in a sentence. A list of words is not enough.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const story = STORIES.find((x) => s.prompt.text.includes(x.text));
  const end = ENDS.find((x) => s.prompt.text.includes(x.ask));
  const all = s.answer.map((a) => a.text ?? '').join('\n');
  if (story === undefined || end === undefined) return false;
  return s.checkpoints.length === 0 && all.includes(story.helps) && all.includes(story.hurts) && end.points.every((p) => all.includes(p)) && RULES.filter((r) => all.includes(r.text)).length === 3;
}

export const theoryUnit = unitsFor('C43')(4, 'Reading a list of variances', 'One event behind several variances, rules for what to look into, and what a variance cannot tell', { build, verify });
