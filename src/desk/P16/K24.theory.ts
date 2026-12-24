/** K24.d5: a case without figures. The five steps at one bottleneck, then an accepted order, labour that can be avoided, or a bottleneck that wanders. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  story: string;
  place: string;
  /** What piles up before it. */
  sign: string;
  free: string;
  before: string;
  buy: string;
  next: string;
  order: string;
  labour: string;
  wander: string;
  flex: string;
}
const CASES: Case[] = [
  { firm: 'Champa Bakery', story: 'bakes bread, cakes and biscuits for a hundred shops.', place: 'the oven', sign: 'trays of dough wait in front of the oven, and some dough is spoilt', free: 'the oven cools down each noon, as all bakers eat at the same time', before: 'the kneading shop makes dough as fast as it can, since it is praised for output', buy: 'a second oven, or oven hours at a hotel kitchen by night', next: 'the packing table, or the number of cakes that the shops can sell', order: 'plain bread for a school, promised for the whole year', labour: 'women from the street who decorate cakes and are paid for each cake', wander: 'before festivals the icing table is short of hours, and in other weeks the oven', flex: 'bakers who can also do the icing' },
  { firm: 'Teesta Printing', story: 'prints books, forms and wedding cards.', place: 'the binding machine', sign: 'printed sheets lie in front of the binding machine for ten days', free: 'the binding machine stands still while its knives are changed in the middle of the day', before: 'the printers run large lots to keep their presses busy', buy: 'a second binding machine, or binding by another works', next: 'the drying room, or the number of orders', order: 'school forms, agreed in spring at a low price', labour: 'people at home who fold cards and are paid for each hundred', wander: 'in the wedding season the folding of cards holds up the work, and in the school season the binding', flex: 'staff who can fold and bind, and a partner works for busy weeks' },
  { firm: 'Mandovi Boats', story: 'builds and repairs small fishing boats.', place: 'the paint hall', sign: 'finished hulls stand in the yard and wait for the paint hall', free: 'hulls with cracks are painted first and only then sent back', before: 'the carpenters begin a new hull as soon as they have a free day', buy: 'a second hall, or fans that dry the paint in half the time', next: 'the engine fitters, or the number of buyers', order: 'three simple boats for a village, with a date before the rains', labour: 'sailmakers who are paid only for each sail', wander: 'in the months of repair the engine fitters are short of time, and in the months of building the paint hall', flex: 'carpenters trained to fit engines' },
  { firm: 'Sonbhadra Glass', story: 'makes bottles, jars and lamp glasses.', place: 'the cooling tunnel', sign: 'hot glass has to be melted again because the cooling tunnel is full', free: 'the tunnel is only half filled when jars and lamp glasses are sent through in turn', before: 'the blowers get a bonus for each hundred pieces', buy: 'a longer tunnel', next: 'the grinding shop, or the demand for bottles', order: 'small bottles for a chemist, agreed for two years', labour: 'painters who decorate lamp glasses at home and are paid by the piece', wander: 'with many lamp glasses the grinding shop is short of time, and with many bottles the tunnel', flex: 'grinders who can work an evening shift when it is needed' },
  { firm: 'Bageshri Instruments', story: 'makes violins, sitars and flutes.', place: 'the tuning room with its two masters', sign: 'finished instruments lie on the shelves until one of the two masters has time', free: 'the masters write bills and take phone calls for two hours a day', before: 'the woodworkers go on with new instruments while others wait', buy: 'a third master, or young people trained over two years', next: 'the varnish room, or the number of players who buy', order: 'forty school flutes, promised for July', labour: 'string makers who are paid for each set of strings', wander: 'in weeks with many violins the varnish room is short of time, and with many sitars the tuning room', flex: 'a varnish worker who learns to tune flutes' },
  { firm: 'Dakshin Clinics', story: 'runs a laboratory that tests blood for 60 doctors.', place: 'the large test machine', sign: 'samples stand in front of the test machine until the evening', free: 'the machine is cleaned at ten in the morning, when most samples arrive', before: 'the drivers bring all samples in one trip, and the desk is praised for fast labels', buy: 'a second machine, or tests at a partner laboratory', next: 'the doctor who signs the reports, or the number of patients', order: 'simple tests for a village camp, promised for this week', labour: 'nurses who take blood at home and are paid for each visit', wander: 'in the fever season the doctor who signs is short of time, and in other weeks the machine', flex: 'a second doctor who signs for some hours in the fever season' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const big = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

const steps = (x: Case): Part => ({
  ask: '(a) Apply the five steps of the theory of constraints to this case. Join two of the steps in one point if you like. (4 marks)',
  title: '(a) The five steps',
  points: [
    `**Identify.** The bottleneck is ${x.place}. The sign is clear: ${x.sign}. In these weeks the other places have time to spare.`,
    `**Exploit.** Win time there before money is spent. Here ${x.free}. This can be changed at once. In the time that there is, first make what earns most for each hour at this place.`,
    `**Subordinate.** The other places follow its pace. Today ${x.before}. Nobody should send on more than ${x.place} can take, apart from a small stock before it, so that it never waits.`,
    `**Elevate, and begin again.** If time is still missing, think of ${x.buy}. The gain has to be higher than the cost. Then look for the next limit, perhaps ${x.next}. Count the gain only up to there.`,
  ],
  guide: [`Bottleneck: ${x.place}, with its sign`, 'Exploit: time won without spending, best use first', 'Subordinate: the pace of the bottleneck for all', `Elevate, and look for the next limit: ${x.next}`],
});

const SECOND: Record<'order' | 'labour' | 'wander', (x: Case) => Part> = {
  order: (x) => ({
    ask: '(b) The planner wants to rank all work by throughput for an hour at the bottleneck. By this ranking one order named in the case would never be done. Discuss this in three points. (3 marks)',
    title: '(b) The order at the end of the list',
    points: [
      `**A promise comes first.** Among the accepted orders are ${x.order}. This work has to be done on time. A broken word costs more than one week with a lower throughput, since others hear of it.`,
      '**The right place for the ranking** is before an order is accepted. It tells the sales staff which work to look for, and at which price work that takes long at the bottleneck is still welcome.',
      '**More than one person should decide.** If the ranking alone rules, the profit of the firm lies in the hands of the planner. Clear rules help: first promises, then the ranking for the time that is left.',
    ],
    guide: [`Accepted work, here ${x.order}, is done first`, 'Ranking used before orders are accepted, and for prices', 'Rules for the planner, not the ranking alone'],
  }),
  labour: (x) => ({
    ask: '(b) The accountant treats all labour as operating expense. Discuss this for the people who are paid by the piece or by the visit. Give three points. (3 marks)',
    title: '(b) Labour that ends with the piece',
    points: [
      `**Two kinds of labour.** Monthly staff are paid whether one piece more is made or not. This is operating expense. But the case also names ${x.labour}. This pay ends if the work is not done.`,
      '**What follows for the ranking.** Such pay has to be taken off the price like material. Without this, work with much of this pay looks too good, and the hours of the bottleneck go to the wrong product. Done rightly, throughput and contribution give the same ranking.',
      '**A longer view.** Over a year or two, posts, leases and machines can be changed too. So a plan for several years has to look at all cost, and not at throughput alone.',
    ],
    guide: [`Totally variable: ${x.labour}`, 'Taken off like material, as else the ranking is wrong', 'In the long run other cost can be changed too'],
  }),
  wander: (x) => ({
    ask: '(b) The works head reports that the bottleneck is not always the same. Explain what this means for planning, and advise the firm. Give three points. (3 marks)',
    title: '(b) A bottleneck that wanders',
    points: [
      `**What happens.** The mix of orders changes: ${x.wander}. The place that is short of time changes with it.`,
      '**What it means for the ranking.** A ranking by hours at one place is right only in the weeks in which this place is short. In the others it leads the firm wrong. So hours needed and hours open should be compared for every place, each week, before the plan is made.',
      `**What helps.** Capacity that can move does more than one large machine. Here the firm could think of ${x.flex}. It can also spread the orders more evenly, by an earlier date or a lower price in quiet weeks.`,
    ],
    guide: ['The mix of orders moves the bottleneck', 'Hours needed and open compared for each place, each week', `Capacity that can move: ${x.flex}`],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [steps(x), SECOND[rng.pick(['order', 'labour', 'wander'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} ${x.story} In most weeks ${x.sign}. ${big(x.free)}. At the same time ${x.before}.\n\nThe owner wants to buy more machines for all departments, “so that everything runs faster”. Among the orders already accepted are ${x.order}. Most staff are paid by the month. Beside them there are ${x.labour}. The works head adds that ${x.wander}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Win time at the bottleneck before you spend money on it.',
      'More machines for all departments help only at one of them.',
      'Take the facts of the case for each point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.place, x.sign, x.free, x.buy].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('K24')(5, 'Case: more machines for everybody?', 'The five steps at one bottleneck, then an accepted order, labour paid by the piece, or a bottleneck that wanders', { build, verify });
