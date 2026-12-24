/** K01.d3, theory: five things seen in a works, each with its cost driver, what to begin with, and the three pillars as a reply to a head who trusts the budget. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K27.kit';

interface Seen {
  driver: string;
  /** What the visitor notes. */
  says: string;
  /** Why this is the driver. */
  why: string;
  /** For execution: a step for this year. */
  todo?: string;
}
interface Case {
  start: string;
  story: string;
  claim: string;
  structure: readonly Seen[];
  execution: readonly Seen[];
  pillars: readonly [place: string, driver: string, chain: string];
  facts: readonly string[];
}

export const CASES: readonly Case[] = [
  {
    start: 'A dairy in a small town sells milk, curd and ice cream.',
    story: 'It buys from 900 farmers. Large dairies from the city sell milk ₹ 3 a litre cheaper. Families in the town praise its curd, which it sells at the same price as others.',
    claim: 'We have kept to our budget for six months in a row, so our costs are in order.',
    structure: [
      { driver: 'Complexity', says: 'It makes 42 kinds of ice cream. Nine of them bring nearly all sales.', why: 'The range is far wider than what is sold. Each kind asks for its own cleaning, tubs and stock.' },
      { driver: 'Scale', says: 'The tank for heating milk was built for 5,000 litres. Those of the city dairies hold 50,000, and need the same two people.', why: 'The size of the plant was settled when it was built. Wages for a litre are ten times as high as in a large tank that is used as fully.' },
      { driver: 'Scope', says: 'It runs its own workshop for lorries, although two garages in the town do such work.', why: 'The dairy does a stage itself that others offer. Whether to do so is a choice about what the firm is to be.' },
    ],
    execution: [
      { driver: 'Management of quality', says: 'Of every 100 tubs of curd, 7 are sour before they reach the shops.', why: 'Milk, work and tubs of the spoilt curd are lost. Others may use the same machines and lose less.', todo: 'Find out at which step the curd turns sour, and check the cold there.' },
      { driver: 'Layout of the plant', says: 'Empty tubs are stored on the upper floor. Two men carry them down all day.', why: 'The place of the store makes the work, and not the product.', todo: 'Move the tubs beside the filling line. The two men can do other work.' },
      { driver: 'Links with suppliers', says: 'All farmers bring their milk between six and seven in the morning. Until noon, nobody has anything to test.', why: 'The work of the farmers and that of the dairy do not fit together.', todo: 'Agree on hours with the farmers, village by village.' },
      { driver: 'Involvement of the work force', says: 'The women at the filling line know why it stops each hour. Nobody has ever asked them.', why: 'Knowledge that is there is not used.', todo: 'Hold a short talk with the filling line each week, and carry out what it proposes.' },
    ],
    pillars: [
      'Should the dairy win by cheap milk or by its curd? The city dairies are ₹ 3 a litre cheaper, so the lowest price is out of reach. The curd, praised by the families, could be something special with a price of its own.',
      'The budget shows that costs are as planned. It does not show what causes them. The five notes do, and each asks for another cure.',
      'From the farmer to the family: what does each step cost, and which one do buyers pay for? It would show, for example, how much of the price of the curd is due to the milk, and how much to delivery to small shops.',
    ],
    facts: ['curd', 'farmers', 'city', 'families'],
  },
  {
    start: 'A maker of wooden toys employs 80 people.',
    story: 'It sells through shops and to schools. Plastic toys cost half as much. The schools say that no other toys last as long, and they never ask for the price first.',
    claim: 'All our variances are below 2%. A firm cannot be run better than that.',
    structure: [
      { driver: 'Technology', says: 'Each wheel is turned by hand. When the works was built, the founder chose this in place of a lathe that turns 20 at a time.', why: 'The process was chosen when the works was planned. It sets the hours for a wheel.' },
      { driver: 'Complexity', says: 'Its list has 310 toys. Most of them are made in lots of less than 50.', why: 'So many toys mean many drawings, set-ups and small lots.' },
      { driver: 'Experience', says: 'Three years ago it began to make dolls’ houses. It has made 400 so far. Its rival has made 20,000 with the same tools, and needs a third of the hours.', why: 'The rival has made fifty times as many and has learnt from them. The tools are the same.' },
    ],
    execution: [
      { driver: 'Use of capacity', says: 'From January to June, the paint shop works two days a week.', why: 'The paint shop costs the same in a slow week. The few toys of these months carry its cost.', todo: 'Paint the plain toys for the autumn in spring, or take in paint work of others in these months.' },
      { driver: 'Design of the product', says: 'A toy train is held together by 34 screws of five sizes.', why: 'The drawing asks for more parts and more work than the toy needs.', todo: 'Draw the train anew, with fewer screws of one size, and let a school test it.' },
      { driver: 'Management of quality', says: 'One toy in 12 is painted twice, because dust falls on the wet paint.', why: 'Work and paint are spent twice for the same toy.', todo: 'Keep the sanding of wood away from the wet paint.' },
      { driver: 'Layout of the plant', says: 'The wood goes from the saw across the yard to the store, and back to the bench beside the saw.', why: 'The place of the store causes a way that adds nothing.', todo: 'Set up a rack for sawn wood between the saw and the bench.' },
    ],
    pillars: [
      'The firm cannot win by price, as plastic toys cost half as much. It can win by toys that last. The schools value this and do not ask for the price first, so the firm should put them first.',
      'Small variances show that the firm works as planned. The plan itself holds all five notes: they are built into the standards and so never show as a variance.',
      'From the tree to the school: which steps make a toy last, and which add cost only? Schools pay for sound wood and firm joints. They do not pay for the way across the yard or the second coat.',
    ],
    facts: ['schools', 'plastic', 'standards', 'last'],
  },
  {
    start: 'A hospital for eyes has 60 beds and does 9,000 operations a year.',
    story: 'It is run by a trust and must cover its costs. A new clinic nearby does the same operation at two thirds of the price. Patients come to the hospital from far away, because hardly any operation there has to be done again.',
    claim: 'The auditors found no waste, and each ward spends what we allow it. What more can be done?',
    structure: [
      { driver: 'Scope', says: 'It makes its own spectacles, in a workshop of four people. Three shops in the same street sell them.', why: 'The hospital does a stage itself that others offer. This is a choice about how far its chain should reach.' },
      { driver: 'Technology', says: 'All records are on paper. This was settled when the hospital opened, and a file must be fetched four times for each patient.', why: 'The way of keeping records was chosen at the start, and it sets the work for each file.' },
      { driver: 'Scale', says: 'The machine for the first test was built to serve 20 patients an hour. The clinic has one of the same kind for 60, with one nurse at each.', why: 'The size of the machine was settled when it was bought. One nurse serves three times as many patients at the larger one.' },
    ],
    execution: [
      { driver: 'Use of capacity', says: 'The operating rooms stand empty from two o’clock on.', why: 'Rooms and machines cost the same, however many operations they serve.', todo: 'Plan operations for the afternoon as well, beginning with two days a week.' },
      { driver: 'Layout of the plant', says: 'Patients change floors five times between the first test and the bed.', why: 'The place of the rooms makes the ways, and nurses walk along with the patients.', todo: 'Bring the tests together on one floor.' },
      { driver: 'Links with suppliers', says: 'Lenses come once a month in one large load, and some are out of date before they are used.', why: 'The deliveries do not fit the work of the hospital.', todo: 'Ask the maker of the lenses for a small load each week.' },
      { driver: 'Involvement of the work force', says: 'Nurses have written down 15 ideas for shorter waiting times. The list has lain in a drawer for a year.', why: 'Those who know the work best are not heard.', todo: 'Go through the list with the nurses, and start with three ideas this month.' },
    ],
    pillars: [
      'The clinic wins by price. The hospital is chosen because hardly any operation has to be done again. It must keep this lead, tell patients about it, and bring its cost down only where care does not suffer.',
      'An audit looks for money that is spent against the rules. It does not ask what causes the cost of an operation. The five notes do.',
      'From the first test to the last check at home: which steps do patients value, and which are only waiting and walking? What they value is an eye that heals at the first try.',
    ],
    facts: ['clinic', 'operation', 'patients', 'audit'],
  },
];
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v'] as const;
const PILLARS = ['Strategic positioning', 'Cost driver analysis', 'Value chain analysis'] as const;
const kindOf = (x: Case, s: Seen) => (x.structure.includes(s) ? 'structure' : 'execution');

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const seen = rng.shuffle([...rng.shuffle([...x.structure]).slice(0, 2), ...rng.shuffle([...x.execution]).slice(0, 3)]);
  const quick = seen.map((s, i) => ({ s, i })).filter(({ s }) => s.todo);
  return {
    prompt: {
      text: `${x.start} ${x.story}\n\nAn adviser looks round for two days and notes:\n${seen.map((s, i) => `- (${ROMAN[i as 0]}) ${s.says}`).join('\n')}\n\nThe head replies: “${x.claim}”\n\n(a) How do cost drivers of structure and of execution differ? Name the driver behind each of the five notes, and its kind. (3 marks)\n(b) With which notes can work begin this year, without a decision on what the firm is to be? Propose one step for each. (1 mark)\n(c) Answer the head with the help of the three pillars of strategic cost management. (3 marks)`,
    },
    conventions: ['No calculation is expected. In part (b), another sensible step earns the mark as well.'],
    checkpoints: [],
    answer: [
      {
        text: [
          '**(a) The drivers**',
          'Drivers of **structure** follow from early choices about what the firm is to be: how large, how many stages, which process, how wide a range. More of them can be too much. Drivers of **execution** show how well the firm runs what it has. Here, better is nearly always cheaper.',
          ...seen.map((s, i) => `(${ROMAN[i as 0]}) **${s.driver}**, a driver of ${kindOf(x, s)}. ${s.why}`),
        ].join('\n'),
      },
      {
        text: [
          '**(b) Where to begin**',
          `With notes ${quick.map(({ i }) => `(${ROMAN[i as 0]})`).join(', ').replace(/, ([^,]*)$/, ' and $1')}. They are matters of execution and need no new direction.`,
          ...quick.map(({ s, i }) => `- (${ROMAN[i as 0]}) ${s.todo}`),
          'The other two are matters of structure. They need a decision at the top, after the question in part (c) on how to win is settled.',
        ].join('\n'),
      },
      { text: ['**(c) Answer to the head**', 'Keeping to a sum shows good control. It does not show that the sum is the right one. Three questions are still open:', ...PILLARS.map((p, i) => `${i + 1}. **${p}.** ${x.pillars[i as 0]}`)].join('\n') },
    ],
    guide: [
      step(0.5, 'The two kinds of drivers told apart'),
      ...seen.map((s, i) => step(0.5, `Note (${ROMAN[i as 0]}): ${s.driver}, a driver of ${kindOf(x, s)}`)),
      step(1, 'A step for each of the three notes on execution'),
      ...PILLARS.map((p) => step(1, `${p}: what it asks, and what it shows in this case`)),
    ],
    watch: [
      'Name the driver, and not only the fault. “They waste time” is not a driver.',
      'Size of the plant and use of the plant are two drivers of different kinds.',
      'In part (c), use the facts on rivals and buyers. A list of the three pillars alone earns little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.start));
  if (!x || s.checkpoints.length > 0) return false;
  const text = s.answer.map((p) => p.text).join('\n');
  const asked = [...s.prompt.text.matchAll(/\n- \(([iv]+)\) (.+)/g)].map((m) => [m[1]!, m[2]!] as const);
  const right = asked.every(([n, says]) => {
    const [a, b] = [x.structure.find((v) => v.says === says), x.execution.find((v) => v.says === says)];
    const d = a ?? b;
    return d !== undefined && text.includes(`(${n}) **${d.driver}**, a driver of ${a ? 'structure' : 'execution'}.`) && (b ? text.includes(`- (${n}) ${b.todo}`) : !text.includes(`- (${n}) `));
  });
  return asked.length === 5 && right && s.guide.reduce((t, g) => t + g.marks, 0) === 7 && x.facts.every((w) => (s.prompt.text + text).toLowerCase().includes(w));
}
export const theoryUnit = unitsFor('K01')(3, 'Case: a budget kept, and costs too high', 'Cost drivers named in five notes, steps for this year, and the three pillars as an answer to the head', { build, verify });
