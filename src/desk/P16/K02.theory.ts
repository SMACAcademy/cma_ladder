/** K02.d3, theory: five notes from a firm sorted into control, reduction and neither, a programme in five steps, and the costs to spare and to cut. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K27.kit';

type Kind = 'control' | 'reduction' | 'luck' | 'short' | 'harm';
const NAME: Record<Kind, string> = {
  control: 'Cost control',
  reduction: 'Cost reduction',
  luck: 'Neither: not the work of the firm',
  short: 'Neither: the cost comes back',
  harm: 'Neither: it harms the service',
};
type Note = readonly [says: string, why: string];
interface Case {
  start: string;
  story: string;
  notes: Readonly<Record<Kind, readonly [Note, Note]>>;
  steps: readonly [string, string, string, string, string];
  good: string;
  bad: string;
  facts: readonly string[];
}

export const CASES: readonly Case[] = [
  {
    start: 'A courier firm carries medicines between hospitals.',
    story: 'Hospitals choose it because its boxes stay cold and always arrive within three hours. Its costs have grown by a fifth in two years. It has a head office in the most expensive street of the town, where no customer ever comes. The drivers fear for their jobs since the word “programme” was heard.',
    notes: {
      control: [
        ['Each Friday, the diesel used by each van is compared with the diesel allowed for its routes.', 'The allowance is taken as given, and use is held against it.'],
        ['A depot that had gone over its limit for overtime planned its shifts anew and is back within the limit.', 'The limit has not changed. The depot returned to it.'],
      ],
      reduction: [
        ['Two rounds that crossed the same bridge were joined. The boxes still arrive in time.', 'The way of working has changed for good, and hospitals lose nothing.'],
        ['The firm found that boxes can be cleaned 40 times and not only 20, as a laboratory has confirmed.', 'The old rule was doubted. Half as many new boxes are needed, and they are just as clean.'],
      ],
      luck: [
        ['Diesel became 6% cheaper in summer.', 'The price is made on the world market and can rise again.'],
        ['The state has dropped the toll on the ring road.', 'The state decided this, and not the firm.'],
      ],
      short: [
        ['New tyres for the vans were moved to next year.', 'The tyres must still be bought, and worn ones are a danger.'],
        ['The yearly training of the drivers was left out.', 'It has to be made up for, and mistakes may come before that.'],
      ],
      harm: [
        ['The boxes get less ice. On hot days, some are no longer cold when they arrive.', 'Cold boxes are the reason why hospitals pay.'],
        ['Night rounds were given up. Hospitals now wait until morning.', 'The promise of three hours is broken at night.'],
      ],
    },
    steps: [
      '**Begin with the strategy.** Write down for what hospitals pay: cold boxes, within three hours. All that serves this is spared.',
      '**Set a high aim.** Costs grew by a fifth in two years. A target of 15% for all that hospitals never see makes people look for new ways.',
      '**Lead from the top.** The head office is the first to give something up. This shows that the matter is serious.',
      '**Win the drivers.** Promise that nobody loses a job through an idea, and ask them first. They know where time and diesel are lost.',
      '**Choose tools and hold the gains.** Study the rounds and the handling of boxes, put each idea through the three tests, lower the standards, and report on them each week.',
    ],
    good: 'Ice, clean boxes and the care of the vans. They carry the promise to the hospitals.',
    bad: 'The rent of the head office in the dearest street. No customer comes there.',
    facts: ['hospitals', 'three hours', 'drivers', 'street'],
  },
  {
    start: 'A school for nurses trains 400 students a year.',
    story: 'It is chosen because each student practises on real wards from the first month. Its costs lie 25% above those of other schools. It still prints all lessons on paper, and its garden is looked after by nine people. The teachers say that a cost programme “is a matter for the office”.',
    notes: {
      control: [
        ['Each month, the kitchen compares its spending on food with the sum allowed for the meals it has served.', 'Spending is held against a target for the same number of meals.'],
        ['The office stopped an order of beds that would have gone beyond the sum approved for the year.', 'The approved sum is protected. Nobody asks whether it could be lower.'],
      ],
      reduction: [
        ['Two courses with the same lessons in their first term now share them. The marks are as good as before.', 'The same teaching reaches more students for the same money.'],
        ['Practice dolls are repaired in the school’s own workshop by students of a nearby college, who need such work for their course. They last twice as long.', 'A new way was found. The dolls serve as well as before, and for longer.'],
      ],
      luck: [
        ['The city lowered the price of water.', 'The city did this. The school uses as much water as before.'],
        ['A friend of the school gave it a second-hand bus this year.', 'A gift lowers the cost once. The school has not become any better at its work.'],
      ],
      short: [
        ['The leaking roof of the hostel will be mended next year, and not this year.', 'The cost comes back, and the water does more harm until then.'],
        ['No new books were bought for the library this year.', 'The gap has to be filled later.'],
      ],
      harm: [
        ['Time on the wards was cut from ten weeks to six.', 'Practice on real wards is the reason why students come.'],
        ['One teacher now goes with thirty students on a ward, and not with ten.', 'Most of the students only look on. They learn less.'],
      ],
    },
    steps: [
      '**Begin with the strategy.** Students come for practice on real wards. This is not to be touched.',
      '**Set a high aim.** The gap to other schools is 25%. A step of 2% a year would not close it.',
      '**Lead from the top.** The head must say that the programme is a matter for all, and give up something of the office first.',
      '**Win the teachers.** Let them look for lessons that are taught twice and paper that nobody reads. They know this, and the office does not.',
      '**Choose tools and hold the gains.** Compare costs with the best school, let services such as the garden prove their need from the start, lower the standards, and watch them each month.',
    ],
    good: 'Teachers and time on the wards. They are the reason why the school is chosen.',
    bad: 'Lessons printed on paper, and a garden with nine people. They add little to what a nurse learns.',
    facts: ['wards', 'teachers', 'garden', 'paper'],
  },
  {
    start: 'A maker of musical instruments builds 6,000 harmoniums a year.',
    story: 'Singers pay more for them because of their sound, which comes from reeds filed by hand. A rival sells plain harmoniums for 30% less. The firm has 48 colours for the wooden case, although nearly all buyers take brown. It gives a dinner for all its suppliers each month.',
    notes: {
      control: [
        ['Whenever a bench uses more glue than its card allows, the foreman asks why.', 'The card is taken as given, and a gap leads to a question.'],
        ['The works stopped overtime in May, when the sum for the year was nearly used up.', 'Spending is held within a sum fixed beforehand.'],
      ],
      reduction: [
        ['A new saw cuts eight cases out of a plank that gave seven. The cases are the same.', 'Less wood is needed for good, and the buyer notices nothing.'],
        ['Keys are now sanded before they are fitted, and not after. This takes half the time and leaves no dust in the reeds.', 'A better order of work saves time for good. The instrument gains by it.'],
      ],
      luck: [
        ['Rosewood is cheaper this year, because a buyer abroad has closed.', 'The price fell for a reason outside the firm.'],
        ['The rupee has gained, so the imported felt costs less.', 'The rate of exchange is not the work of the firm.'],
      ],
      short: [
        ['The planing machine was not overhauled this year.', 'The overhaul is still due, and a breakdown may come first.'],
        ['No apprentice was taken on, although two reed makers retire in three years.', 'It takes years to learn the work. The cost of training is only put off.'],
      ],
      harm: [
        ['Some reeds are now stamped by a machine. Singers hear the difference.', 'The sound is the reason why singers pay more.'],
        ['The last tuning was left out, as “hardly anybody hears it”. More instruments come back.', 'Buyers do hear it, as the returns show.'],
      ],
    },
    steps: [
      '**Begin with the strategy.** The firm lives from its sound and not from a low price. The reeds and the tuning are not to be touched.',
      '**Set a high aim.** The rival is 30% cheaper. The firm need not match this price, but a target of 10% on all that singers do not hear would leave it money for its reeds.',
      '**Lead from the top.** The dinners for suppliers are given by the head. They should go first.',
      '**Win the craftsmen.** Ask each bench for ideas, and promise that time saved goes into the sound and not into dismissals.',
      '**Choose tools and hold the gains.** Fewer colours, value analysis of the case, work study at the benches. Then lower the standards and watch them.',
    ],
    good: 'Reeds filed by hand, and the last tuning. For these singers pay more.',
    bad: 'The 48 colours, of which hardly any but brown are sold, and a dinner each month.',
    facts: ['reeds', 'singers', 'colours', 'dinner'],
  },
];
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v'] as const;
const KINDS: readonly Kind[] = ['control', 'reduction', 'luck', 'short', 'harm'];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const notes = rng.shuffle([...KINDS]).map((k) => ({ k, note: x.notes[k][rng.int(0, 1) as 0 | 1] }));
  return {
    prompt: {
      text: `${x.start} ${x.story}\n\nThe head shows you a list with the title “Our cost reductions of this year”:\n${notes.map(({ note }, i) => `- (${ROMAN[i as 0]}) ${note[0]}`).join('\n')}\n\n(a) Give two differences between cost control and cost reduction. (1 mark)\n(b) Go through the list. Say for each point whether it is cost control, a cost reduction, or neither, and why. (2½ marks)\n(c) Draft a cost programme for the next year in five steps that fit this case. (2½ marks)\n(d) Name a cost that must be spared and one that should go first. (1 mark)`,
    },
    conventions: ['No calculation is expected. Other sound steps in part (c) earn the marks as well, if they use the facts of the case.'],
    checkpoints: [],
    answer: [
      {
        text: [
          '**(a) Two differences**',
          '- **The standard.** Control takes the standard as given and holds cost to it. Reduction doubts the standard and looks for a lower one.',
          '- **The end.** Control has done its work when the target is met. Reduction never ends, as each way of working can be made better.',
        ].join('\n'),
      },
      { text: ['**(b) The list**', ...notes.map(({ k, note }, i) => `(${ROMAN[i as 0]}) **${NAME[k]}.** ${note[1]}`), 'So only one of the five points belongs on a list of cost reductions.'].join('\n') },
      { text: ['**(c) A programme for the next year**', ...x.steps.map((s, i) => `${i + 1}. ${s}`)].join('\n') },
      { text: ['**(d) Good and bad costs**', `- **To be spared:** ${x.good}`, `- **To go first:** ${x.bad}`].join('\n') },
    ],
    guide: [
      step(1, 'Two real differences between control and reduction'),
      ...notes.map(({ k }, i) => step(0.5, `Point (${ROMAN[i as 0]}): ${NAME[k].charAt(0).toLowerCase()}${NAME[k].slice(1)}, with the reason`)),
      ...['Strategy first', 'A high aim', 'The top leads', 'People are won', 'Tools chosen, and gains held'].map((t) => step(0.5, `Programme: ${t.charAt(0).toLowerCase()}${t.slice(1)}, with facts of the case`)),
      step(1, 'One good cost and one bad cost, each with its reason'),
    ],
    watch: [
      'Put each point through the three tests: real, lasting, without harm.',
      'Holding a cost to its limit is good work, but it is control.',
      'A programme that would fit any firm earns little. Use what buyers value here, and what they never see.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.start));
  if (!x || s.checkpoints.length > 0) return false;
  const text = s.answer.map((p) => p.text).join('\n');
  const asked = [...s.prompt.text.matchAll(/\n- \(([iv]+)\) (.+)/g)].map((m) => [m[1]!, m[2]!] as const);
  const kinds = asked.map(([n, says]) => {
    const k = KINDS.find((v) => x.notes[v].some((note) => note[0] === says));
    const why = k && x.notes[k].find((note) => note[0] === says)![1];
    return k && text.includes(`(${n}) **${NAME[k]}.** ${why}`) ? k : null;
  });
  return new Set(kinds).size === 5 && !kinds.includes(null) && s.guide.reduce((t, g) => t + g.marks, 0) === 7 && x.facts.every((w) => (s.prompt.text + text).toLowerCase().includes(w));
}
export const theoryUnit = unitsFor('K02')(3, 'Case: a list of “cost reductions”', 'Five points sorted into control, reduction and neither, a programme in five steps, and the costs to spare and to cut', { build, verify });
