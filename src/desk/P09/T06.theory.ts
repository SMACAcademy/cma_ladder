/** T06.d4: theory. Dependent demand, the three inputs with a fault in one of them, and what MRP II would add in the case of a firm. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  makes: string;
  /** An item with independent demand and one with dependent demand. */
  own: string;
  derived: string;
  per: string;
  /** What each of the inputs holds in this firm. */
  master: string;
  bill: string;
  record: string;
  /** A mishap, the input that was wrong, and what follows. */
  mishap: string;
  fault: string;
  cure: string;
  /** A trouble that MRP II would have prevented, and how. */
  trouble: string;
  gain: string;
}
const CASES: Case[] = [
  {
    firm: 'Betul Scooters', makes: 'electric scooters', own: 'new scooters sold to riders', derived: 'wheels for new scooters', per: 'Two wheels go into each planned scooter.',
    master: '300 scooters in week 20', bill: 'one battery, two wheels and one frame for each scooter', record: '180 wheels in stock, four weeks to deliver batteries',
    mishap: 'last month the line stood still, as 90 wheels that the computer showed were not in the store', fault: 'Inventory records', cure: 'Stores have to be counted often and every issue has to be booked at once.',
    trouble: 'an export order was accepted, although the paint shop had no free hours', gain: 'MRP II would have set the order against the hours of the paint shop before anybody said yes.',
  },
  {
    firm: 'Ujjaini Sewing Machines', makes: 'sewing machines for homes and tailors', own: 'machines ordered by dealers', derived: 'needles packed with each new machine', per: 'A pack of five needles goes with each planned machine.',
    master: '500 home models in week 12, 200 tailor models in week 14', bill: 'one arm, one motor and five needles for each machine', record: '900 motors on order for week 10',
    mishap: 'the new motor needs a longer belt, but the old belt was ordered for 700 machines', fault: 'Bill of materials', cure: 'Each change of design has to reach the bill of materials before the next plan is run.',
    trouble: 'the firm ran out of cash in May, when motors, cloth plates and wages were due at once', gain: 'MRP II would have turned the planned orders into rupees and shown the peak in May weeks ahead.',
  },
  {
    firm: 'Sirohi Kitchenware', makes: 'pressure cookers in nine sizes', own: 'spare rubber rings sold in shops', derived: 'handles for new cookers', per: 'Two handles go on each planned cooker.',
    master: '1,200 cookers of 5 litres in week 33', bill: 'one body, one lid, one ring and two handles for each cooker', record: '4,000 rings in stock, two weeks to deliver handles',
    mishap: 'sales had promised 800 cookers to a wedding fair, but nobody had put them on the list of finished products', fault: 'Master production schedule', cure: 'Every promise to a customer has to go into the master schedule first.',
    trouble: 'purchasing, sales and the works each kept a plan of its own, with different figures', gain: 'With MRP II, all departments work with one common plan and one set of figures.',
  },
  {
    firm: 'Kachchh Tractors', makes: 'small tractors for orchards', own: 'tractors asked for by farmers', derived: 'gear wheels in new gearboxes', per: 'The bill lists 14 gear wheels for each planned gearbox.',
    master: '60 tractors in week 8 and 80 in week 11', bill: 'one engine, one gearbox and four tyres for each tractor', record: '35 gearboxes in stock, six weeks to deliver engines',
    mishap: 'the supplier of engines now takes ten weeks, but the orders still went out six weeks ahead', fault: 'Inventory records', cure: 'Lead times are a part of these records and have to be brought up to date.',
    trouble: 'the works made 60 gearboxes a week instead of the 75 that were planned, and nobody told the planner', gain: 'In a closed loop, the actual output flows back, and the plan is corrected each week.',
  },
  {
    firm: 'Mandu Loudspeakers', makes: 'loudspeakers for halls and homes', own: 'loudspeakers bought by music lovers', derived: 'magnets for new loudspeakers', per: 'One magnet goes into each planned loudspeaker.',
    master: '900 home models in week 40', bill: 'one magnet, one coil, one cone and eight screws for each loudspeaker', record: '2,400 screws in stock, five weeks to deliver magnets',
    mishap: 'the list gave four screws for a unit instead of eight, and half of the lot could not be closed', fault: 'Bill of materials', cure: 'Someone has to check each bill against a finished unit before it is used.',
    trouble: 'the managing director asked what a second shift would cost and bring, and waited three weeks for an answer', gain: 'MRP II can answer such “what if” questions from its own data within a day.',
  },
  {
    firm: 'Satpura Cots', makes: 'cots and cradles', own: 'cradles ordered by hospitals', derived: 'slats for new cots', per: 'Twelve slats go into each planned cot.',
    master: '150 cots in week 5, 90 cradles in week 6', bill: 'two ends, twelve slats and one base for each cot', record: '700 slats in stock, 600 on order for week 3',
    mishap: 'the list of finished products named 400 cots for a week in which the works can make 150', fault: 'Master production schedule', cure: 'The schedule has to be one that the works can really meet. Otherwise parts pile up for cots that nobody can finish.',
    trouble: 'the drilling machine had work for 70 hours in a week of 48', gain: 'MRP II checks the hours of each machine against the planned orders and shows the overload in time.',
  },
];

const LONG: Record<string, string> = {
  'Master production schedule': 'It names the finished products that are to be ready, with their numbers and weeks.',
  'Bill of materials': 'It lists what goes into one unit of a product, level by level.',
  'Inventory records': 'They show stock, units on order and the lead time of each item.',
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes} and plans its parts by MRP.\n\n(a) Explain the difference between independent and dependent demand. Use these two examples: ${x.own}; ${x.derived}. (1 mark)\n(b) Name the three inputs of MRP, and say what each of them tells the planner. (3 marks)\n(c) A recent mishap: ${x.mishap}. Which input was at fault, and what should the firm do? (1 mark)\n(d) A second trouble: ${x.trouble}. Explain how manufacturing resource planning (MRP II) differs from MRP, and how it would have helped here. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Two kinds of demand**\n1. **Independent demand** comes from customers and has to be forecast, such as ${x.own}. **Dependent demand** follows from the plan for another item and is worked out, such as ${x.derived}. ${x.per}` },
      { text: `**(b) Three inputs**\n2. **Master production schedule.** ${LONG['Master production schedule']} Here, for example: ${x.master}.\n3. **Bill of materials.** ${LONG['Bill of materials']} Here: ${x.bill}.\n4. **Inventory records.** ${LONG['Inventory records']} Here: ${x.record}.` },
      { text: `**(c) The mishap**\n5. **At fault: ${x.fault.toLowerCase()}.** What happened: ${x.mishap}. MRP takes its inputs for true, so an error in them goes through to all orders. ${x.cure}` },
      { text: `**(d) MRP II**\n6. **The difference.** MRP plans parts and dates. MRP II, manufacturing resource planning, joins this plan with capacity, actual results from the shop, sales, purchasing and finance. It gives the plan in units and in rupees.\n7. **The help in this case.** What went wrong: ${x.trouble}. ${x.gain}` },
    ],
    guide: [
      step(1, 'Part (a): one kind is forecast, the other worked out, with both examples placed'),
      step(1, 'Part (b): master production schedule, with what it tells'),
      step(1, 'Part (b): bill of materials, with what it tells'),
      step(1, 'Part (b): inventory records, with stock, orders and lead times'),
      step(1, `Part (c): ${x.fault.toLowerCase()} named as the cause, with a remedy`),
      step(1, 'Part (d): MRP II adds capacity, feedback, sales and finance to the plan for parts'),
      step(1, 'Part (d): the help in this case'),
    ],
    watch: [
      'Lead times belong to the inventory records, and not to the bill of materials.',
      'MRP II is not a second run of MRP. The letters stand for other words: resource, and not requirements.',
      'In part (c), name one input. A list of everything that might go wrong earns nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  return [x.own, x.derived, x.mishap, x.trouble].every((f) => s.prompt.text.includes(f) && answer.includes(f)) && [x.master, x.bill, x.record, x.cure, x.gain].every((f) => answer.includes(f)) && x.fault in LONG
    && points.length === 7 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('T06')(4, 'Theory: inputs of MRP and the step to MRP II', 'Two kinds of demand, the three inputs, the fault behind a mishap, and what MRP II would add', { build, verify });
