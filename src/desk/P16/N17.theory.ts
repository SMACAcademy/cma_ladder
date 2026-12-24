/** N17.d5: a case without figures. The right method for four forecasts of one firm, then a model that fits too well, twins among the causes, or a panel of experts. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { cap, guidePart, listPart, sevenPoints, type Part } from './N17.kit';

interface Case {
  firm: string;
  story: string;
  /** Something bought often, with no trend and no season. */
  small: string;
  smallFact: string;
  /** Result with two known causes. */
  result: string;
  causes: readonly [string, string];
  /** A series that turns earlier. */
  early: string;
  earlyFact: string;
  main: string;
  /** How far ahead the early series can see. */
  ahead: string;
  /** Something entirely new, and an older thing like it. */
  fresh: string;
  old: string;
  oldFact: string;
  /** Twin of the first cause. */
  twin: string;
  /** Useless causes in the trainee's model. */
  odd: string;
  /** Loudest voice in the house. */
  boss: string;
}
const CASES: Case[] = [
  { firm: 'Vipasha Lifts', story: 'builds lifts into new houses and repairs them', small: 'light bulbs for the cabins', smallFact: 'The use changes a little from month to month, without a direction', result: 'length of a repair', causes: ['the number of stops', 'the age of the lift'], early: 'building permits of the city', earlyFact: 'Permits are published each month, and a lift is ordered about ten months after the permit', main: 'orders for new lifts', ahead: 'in the next ten months', fresh: 'a lift for wheelchairs in private homes', old: 'the stair seats', oldFact: 'The firm has sold stair seats to the same kind of families since 2017', twin: 'the height of the house', odd: 'the day of the week and the name of the street', boss: 'the founder' },
  { firm: 'Ranjani Printers', story: 'prints schoolbooks and posters', small: 'glue for the bindings', smallFact: 'The use goes up and down by chance around one level', result: 'power used in a week', causes: ['the machine hours', 'the number of colour changes'], early: 'new pupils entered at the schools of the state', earlyFact: 'The schools count new pupils in January, and books are ordered from April on', main: 'orders for schoolbooks', ahead: 'from April on', fresh: 'books that read themselves aloud', old: 'the books with a disc', oldFact: 'The firm has the monthly sales of books with a disc from their first year to their last', twin: 'the wage bill of the printers', odd: 'the weather and the colour of the last poster', boss: 'the head of sales' },
  { firm: 'Samudrika Clinics', story: 'runs four clinics in one city', small: 'paper masks', smallFact: 'The use is much the same in every week', result: 'length of a visit', causes: ['the age of the patient', 'the number of complaints'], early: 'cases of fever reported in the villages upriver', earlyFact: 'The villages report cases each week, and the fever reaches the city about two weeks later', main: 'patients with fever', ahead: 'in the next two weeks', fresh: 'visits by video', old: 'the advice by phone', oldFact: 'The clinics have counted the calls for advice by phone since the first day', twin: 'the number of pills that the patient takes', odd: 'the first letter of the name and the number of the room', boss: 'the chief doctor' },
  { firm: 'Sarvesh Tyres', story: 'makes tyres for lorries and tractors', small: 'chalk for marking', smallFact: 'The use has no trend and no season', result: 'wear of a tyre in a year', causes: ['the kilometres', 'the load'], early: 'orders for new lorries at the lorry makers', earlyFact: 'The makers publish their orders each quarter, and the lorries need their first new tyres two years later', main: 'sales of tyres for repairs', ahead: 'in the next two years', fresh: 'tyres for electric vans', old: 'the tyres for gas vans', oldFact: 'When gas vans came up, the firm noted its sales month by month', twin: 'the amount of fuel', odd: 'the colour of the lorry and the name of the driver', boss: 'the works manager' },
];

const four = (x: Case): Part => ({
  ask: `(a) The firm needs four forecasts:\n1. the use of ${x.small} next month\n2. the ${x.result}\n3. the ${x.main} ${x.ahead}\n4. the first two years of ${x.fresh}\n\nRecommend one method for each and give the reason from the case. Use each method once. (4 marks)`,
  title: '(a) One method for each forecast',
  points: [
    `**Exponential smoothing for ${x.small}.** ${x.smallFact}. The method needs only the last forecast, the last figure and a small constant. A dearer method would cost more than a wrong forecast of such a cheap thing.`,
    `**Regression with two causes for the ${x.result}.** Two causes are known: ${x.causes[0]} and ${x.causes[1]}. Both can be read off beforehand, so the firm can put them into the equation. Each slope then shows the effect of one cause while the other stays the same.`,
    `**A leading indicator for the ${x.main}.** ${x.earlyFact}. So the ${x.early} turn first and give the firm time to act. It should measure how long the time between the two series is and whether it stays the same.`,
    `**Historical analogy for ${x.fresh}.** There are no figures for something new. ${x.oldFact}. The course of ${x.old} can stand in for it. The firm must list what is different this time and correct the figure for it.`,
  ],
  guide: [`Exponential smoothing: ${x.small}`, `Two causes: ${x.causes[0]} and ${x.causes[1]}`, `Leading series: ${x.early}`, `Older case: ${x.old}`],
});

const SECOND: Record<'over' | 'twins' | 'panel', (x: Case) => Part> = {
  over: (x) => ({
    ask: `(b) A trainee explains the ${x.result} by nine causes, among them ${x.odd}. The model uses twelve old cases and explains nearly all of the variation. Say in three points what you think of it, and end with your advice. (3 marks)`,
    title: '(b) A fit that is too good',
    points: [
      `**The model has learnt chance.** With nine causes for only twelve cases, it can copy almost any figures. Nobody can say why ${x.odd} should change the ${x.result}. This is over-fitting.`,
      '**The high share proves nothing here.** r² never falls when a cause is added, even a useless one. It measures how well the old cases are copied and not how well new ones are forecast.',
      `**Advice.** Go back to ${x.causes[0]} and ${x.causes[1]}, for which there is a reason. Test both models on new cases that neither has seen, and keep the one with the smaller errors there. I expect that this will be the small one.`,
    ],
    guide: ['Nine causes for twelve cases: over-fitting', 'r² cannot fall when causes are added', `Test on new cases, with ${x.causes[0]} and ${x.causes[1]}`],
  }),
  twins: (x) => ({
    ask: `(b) A trainee has added ${x.twin} as a third cause of the ${x.result}. It rises and falls almost exactly with ${x.causes[0]}. The forecasts are as good as before, but one slope now has a sign that makes no sense. Explain in three points what has happened, and end with your advice. (3 marks)`,
    title: '(b) Twins among the causes',
    points: [
      `**Two causes tell the same story.** As ${x.twin} moves together with ${x.causes[0]}, the data hardly show one without the other. This is multicollinearity.`,
      '**The single slopes are no longer safe.** The model shares the common effect between the two almost by chance, so one can get too much and the other a wrong sign. The sum of both still fits, which is why the forecasts have not suffered.',
      `**Advice.** Leave one of the two out. I would keep ${x.causes[0]} and drop ${x.twin}, as the model worked without it. If the firm wants to know the effect of ${x.twin} alone, it must collect cases in which the two move apart.`,
    ],
    guide: [`${cap(x.twin)} moves with ${x.causes[0]}: multicollinearity`, 'Single slopes unsafe, forecasts unharmed', 'One of the twins left out, or new cases collected'],
  }),
  panel: (x) => ({
    ask: `(b) For ${x.fresh}, the firm also wants to hear its own managers. In the last meeting, everybody agreed with ${x.boss} within five minutes. Explain in three points how the Delphi method would change this, and end with your advice. (3 marks)`,
    title: '(b) Many heads instead of one voice',
    points: [
      `**What went wrong.** The meeting was meant to collect the opinion of several people. When all follow ${x.boss}, the firm has one opinion and not many. What the others know stays hidden.`,
      '**What Delphi does.** The people are asked in writing and apart from each other. Somebody collects the answers and sends them back as a summary, without names. Then all may correct their figure. After two or three rounds, the answers usually lie closer together, and reasons have counted for more than rank.',
      `**Advice.** Use Delphi for ${x.fresh}, with ${x.boss} as one voice among others, and add some people from outside. It takes some weeks, which is fair for a new line. For small decisions, a short meeting remains good enough.`,
    ],
    guide: [`One voice, that of ${x.boss}`, 'Written rounds, apart and without names', 'A Delphi panel for the new line, a meeting for small matters'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [four(x), SECOND[rng.pick(['over', 'twins', 'panel'] as const)](x)];
  const facts = rng.shuffle([
    `${x.smallFact.replace('The use', `The use of ${x.small}`)}.`,
    `The ${x.result} depends mostly on ${x.causes[0]} and ${x.causes[1]}, and the firm has noted both for years.`,
    `${x.earlyFact}.`,
    `${x.oldFact}. For ${x.fresh}, there is no figure at all.`,
  ]);
  return {
    prompt: { text: `${x.firm} ${x.story}. These facts are known:\n${facts.map((f) => `- ${f}`).join('\n')}\n\n${a.ask}\n\n${b.ask}` },
    conventions: ['Give each point two to four sentences and link it to a fact of the case. No figures are needed.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Name the fact that calls for the method. A list of methods alone earns little.',
      'A series that turns earlier is something else than a cause that is known beforehand.',
      'Part (b) must end with a clear advice.',
    ],
  };
}
export const theoryUnit = unitsFor('N17')(5, 'Four forecasts, four methods', 'A method for each forecast of a firm, and a model that fits too well, causes that are twins, or a meeting with one voice', { build, verify: sevenPoints });
