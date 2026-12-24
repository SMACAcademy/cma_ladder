/** T05.d4: theory. What aggregate planning is, three ways to meet the peak of a firm's case with their limits, and which costs decide. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  does: string;
  /** One common unit for its plan. */
  unit: string;
  why: string;
  /** Three ways open to the firm, each with what it would do here and where it stops. */
  ways: readonly (readonly [way: string, use: string, limit: string])[];
  /** One fact, and the way that it rules out. */
  fact: string;
  out: string;
}
const CASES: Case[] = [
  {
    firm: 'Alaknanda Woollens', does: 'knits 60 kinds of sweaters and shawls, most of which are sold from October to January', unit: 'Hours of knitting', why: 'A shawl and a sweater cannot be added as pieces, but the hours that they take can.',
    ways: [['Stock', 'Plain sweaters of lasting patterns can be knitted from April on.', 'Money and space are tied up, and patterns that go out of fashion stay on the shelf.'], ['Overtime', 'The staff can work two hours longer from September.', 'People get tired, and each hour costs more than a regular one.'], ['Subcontractors', 'Home knitters can take over simple shawls.', 'Quality and dates have to be watched closely.']],
    fact: 'skilled knitters who leave are hard to get back', out: 'Hiring for the season and lay-off afterwards. The firm would lose skill each spring and pay for training each autumn.',
  },
  {
    firm: 'Mandakini Ices', does: 'makes 45 kinds of ice cream, with a peak from March to June', unit: 'Litres', why: 'All flavours go through the same freezers, and litres show how full these are.',
    ways: [['Part-time staff', 'Students can help with packing in the hot months.', 'They need some training, and rules of hygiene must be kept.'], ['Overtime', 'A longer day in May raises output at once.', 'The freezers set a limit, whatever the staff does.'], ['Shifting demand', 'Family packs for weddings in winter bring orders in the quiet months.', 'The lower price must be paid for by better use of the plant.']],
    fact: 'the cold store holds only ten days of output', out: 'Level output with stock for the whole summer. It would need a store many times larger.',
  },
  {
    firm: 'Pushpa Airways', does: 'flies holiday-makers to the hills, with a rush in May and in October', unit: 'Seats', why: 'All flights sell seats, whatever the route, and seats show how many planes and crews are needed.',
    ways: [['Shifting demand', 'Cheap fares in February bring travellers to empty planes.', 'Families with children at school cannot travel then.'], ['Overtime', 'Crews can fly more hours in the two busy months.', 'The law limits flying hours for reasons of safety.'], ['Subcontractors', 'Planes with crews can be chartered from another line.', 'They are dear just when everybody wants them.']],
    fact: 'a seat that flies empty is lost', out: 'Stock. A service cannot be made in quiet months and kept for busy ones.',
  },
  {
    firm: 'Dhanush Crackers', does: 'makes fireworks, nine tenths of which are sold in the four weeks before one festival', unit: 'Hours of filling', why: 'A rocket and a sparkler are very different pieces, but both need the hours of trained hands.',
    ways: [['Stock', 'Work goes on evenly from January, and the store fills up.', 'Stores for fireworks must be licensed and far from houses, so space is dear.'], ['Hiring', 'Helpers for packing can come for the last three months.', 'They may not do dangerous work without training.'], ['Shifting demand', 'Shows for weddings and sports events bring orders in other months.', 'These orders are few, compared with the festival.']],
    fact: 'the licence of the works allows neither night work nor long shifts in the filling sheds', out: 'Overtime in the filling sheds. Safety comes before the plan.',
  },
  {
    firm: 'Vaigai Notebooks', does: 'makes 80 kinds of exercise books, with a peak in May before schools open', unit: 'Tonnes of paper', why: 'Thick and thin books use the same machines, and their weight shows the work better than their number.',
    ways: [['Stock', 'Books of standard size keep for years and can be made from November on.', 'Paper and space are paid for months before the money comes in.'], ['Overtime', 'A second half-shift can run in April.', 'The machines need care, and repairs would fall into the busiest weeks.'], ['A second product with the opposite season', 'Diaries and calendars fill the machines from September to November.', 'They need other covers and other buyers.']],
    fact: 'other printers in the town are full in the same months', out: 'Subcontractors nearby. They have their own peak at the same time.',
  },
  {
    firm: 'Tungabhadra Pumps', does: 'makes 30 sizes of farm pumps, most of them sold from February to May', unit: 'Hours of machining', why: 'A large pump takes six times the hours of a small one, so pieces would mislead.',
    ways: [['Stock', 'The five most common sizes can be made ahead in the rains.', 'Rare sizes might wait for years.'], ['Subcontractors', 'Castings can be bought from a foundry in the peak.', 'The foundry learns the design, and faults show up late.'], ['Letting customers wait', 'For the largest sizes, buyers accept eight weeks.', 'Farmers who need a small pump go to another shop.']],
    fact: 'the works already runs two shifts and six days a week in spring', out: 'Overtime in spring. There are hardly any hours left to add.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const ways = rng.shuffle(x.ways);
  return {
    prompt: {
      text: `${x.firm} ${x.does}. The board asks for an aggregate plan.\n\n(a) Explain what an aggregate plan settles, and which horizon it covers. (1 mark)\n(b) Suggest a common unit for the plan of this firm, with your reason. (1 mark)\n(c) Three ways to meet the peak are under discussion: ${ways.map(([w]) => w.toLowerCase()).join('; ')}. Show for each of them how the firm could use it, and where its limit lies. (3 marks)\n(d) The manager points out that ${x.fact}. Which way of meeting the peak does this rule out, and why? (1 mark)\n(e) Which costs should be compared when the plans are ready, and which can be left out? (1 mark)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) and (b) The plan and its unit**\n1. **Aggregate plan.** The plan settles total output, staff and stock for each month or quarter, about 3 to 12 months ahead. Buildings and large machines are taken as given. Single products follow later, in the master production schedule.\n2. **Common unit: ${x.unit.toLowerCase()}.** ${x.why}` },
      { text: ['**(c) Three ways to meet the peak**', ...ways.map(([w, u, l], i) => `${i + 3}. **${w}.** ${u} The limit: ${l.charAt(0).toLowerCase()}${l.slice(1)}`)].join('\n') },
      { text: `**(d) and (e) What is ruled out, and what decides**\n6. **The fact that ${x.fact}** rules out one way. ${x.out}\n7. **Costs.** Those that differ between the plans are compared: changes of output or staff, extra pay for overtime, extra price of bought units, holding stock, and customers who wait or go elsewhere. Costs that are the same in all plans are left out, such as rent of the works and material at an equal price.` },
    ],
    guide: [
      step(1, 'Part (a): totals of output, staff and stock, about 3 to 12 months ahead'),
      step(1, `Part (b): a common unit such as ${x.unit.toLowerCase()}, with a reason`),
      ...ways.map(([w]) => step(1, `Part (c): ${w.toLowerCase()}, with a use in this firm and a limit`)),
      step(1, 'Part (d): the way that is ruled out, with the reason'),
      step(1, 'Part (e): costs that differ are compared, equal costs are left out'),
    ],
    watch: [
      'An aggregate plan does not list single products. That is the task of the master production schedule.',
      'Name the limit of each way. A list of ways alone earns only a part of the marks.',
      'Go by the facts of the case, and not by a general list.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  return s.prompt.text.includes(x.does) && s.prompt.text.includes(x.fact) && answer.includes(x.out) && x.ways.every(([w, u]) => s.prompt.text.includes(w.toLowerCase()) && answer.includes(`**${w}.** ${u}`))
    && points.length === 7 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('T05')(4, 'Theory: a plan for a season', 'What the plan settles, its unit, three ways to meet the peak with their limits, and the costs that decide', { build, verify });
