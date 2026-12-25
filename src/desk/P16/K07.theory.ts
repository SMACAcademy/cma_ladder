/** K07.d4: a case without figures. Three reports that do not fit lean work, then one of three shorter questions on the same case. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Sign { name: string; fact: string; why: string; instead: string }
interface Case {
  firm: string;
  what: string;
  /** What lean work has changed on the shop floor. */
  change: string;
  signs: readonly [Sign, Sign, Sign];
  /** Accounts department: a late report, wasted work, blame. */
  late: string; lateCure: string;
  waste: string; wasteCure: string;
  blame: string; blameCure: string;
  /** State of the stock: what is low and in sight, and what is not. */
  low: string; high: string;
  flow: string; room: string; money: string;
}
const CASES: Case[] = [
  {
    firm: 'Lakshana Valves', what: 'makes valves for water pipes',
    change: 'Orders used to take six weeks and now take three days. Fitters change the tools of the lathe in minutes, and nobody makes valves that have not been ordered.',
    signs: [
      { name: 'Hours in which the lathe runs', fact: 'The lathe stands still for two hours a day, and the report calls this a loss.', why: 'The lathe has made all that was ordered. If it ran on, valves would lie in the store', instead: 'the time of the lathe split into productive, lost and free' },
      { name: 'Number of set-ups', fact: 'Set-ups have risen from two a week to three a day, and the report marks this in red.', why: 'Each set-up now takes minutes. The number says nothing about the time, and small lots are what makes three days possible', instead: 'minutes lost by set-ups in a week' },
      { name: 'Price of brass against the standard', fact: 'The buyer is blamed, as small deliveries of brass cost a little more than the standard price.', why: 'The report sees the price and not that small deliveries leave less brass lying about', instead: 'the whole cost of material for the stream, with days of stock beside it' },
    ],
    late: 'The cost report on a month arrives three weeks after its end.', lateCure: 'a short statement of the stream each Monday',
    waste: 'Three clerks copy the time sheets of each fitter into a list for each order.', wasteCure: 'With orders that are out after three days, time sheets for each order can go. The three clerks can work on better things',
    blame: 'The names of the slowest fitters stand in the report.', blameCure: 'ask the fitters what slows them down and look for the cause with them',
    low: 'Finished valves fit on two shelves beside the gate.', high: 'Brass bars still lie in four stores, and the counts are often wrong.',
    flow: 'days from order to sending', room: 'free time of the lathe and of the fitters', money: 'cost of a valve sent, on average for the week',
  },
  {
    firm: 'Manjari Uniforms', what: 'sews uniforms for schools',
    change: 'Cutters, sewers and packers now sit in one row. A uniform is finished in a day, and piles of cut cloth between the rooms are gone.',
    signs: [
      { name: 'Overhead recovered by hours', fact: 'Overhead is recovered by sewing hours. As fewer hours are needed for a uniform, the report shows overhead “not recovered”.', why: 'Rent and pay are as before. That fewer hours are needed is the success, and the report shows it as a loss', instead: 'the full costs of the stream at their real amount, without any recovery' },
      { name: 'Pieces for each sewer', fact: 'A sewer who helps at the cutting table loses points for pieces.', why: 'It rewards piles at one place. In a row, everybody must help where work waits', instead: 'uniforms finished by the whole row in a day' },
      { name: 'Cost of each room', fact: 'The report still shows cutting, sewing and packing as three rooms with a budget each.', why: 'The three rooms no longer exist as separate places of work, and nobody answers for the whole way of a uniform', instead: 'one statement for the row, from cloth to box' },
    ],
    late: 'The head of the row gets the cost of a month six weeks after its end.', lateCure: 'the cost of the week on a board at the row',
    waste: 'Each piece of cloth is booked four times: at arrival, at cutting, at sewing and at packing.', wasteCure: 'As a uniform is finished in a day, the bookings at sewing and packing tell nothing new. These two can go at once. Arrival and cutting stay as long as the hall is full of cloth',
    blame: 'After each month with a high cost, one sewer is called to the office and has to explain it.', blameCure: 'go to the row and look at the whole way of a uniform together with the sewers',
    low: 'Finished uniforms are sent each evening.', high: 'Cloth for next year already fills a hall, bought for its low price.',
    flow: 'uniforms finished for each person in a week', room: 'share of time that goes into waiting and searching', money: 'sales of the row less cloth, pay and all its other costs',
  },
  {
    firm: 'Nayantara Pumps', what: 'makes pumps for farms',
    change: 'Foundry, turning shop and assembly now work to one signal: a pump is begun when one has been sold. Stock has fallen by half.',
    signs: [
      { name: 'Profit at full cost', fact: 'The accounts show less profit than last year, though sales, prices and costs are the same.', why: 'Fixed cost of last year lay in the stock and is charged now. As fewer pumps are made than sold, cash grows at the same time', instead: 'a statement in which the change in stock has a line of its own' },
      { name: 'Output against the plan', fact: 'The foundry is praised only when it pours more than the plan of the quarter.', why: 'More than the signal asks for would only fill the store again', instead: 'the share of pumps that are sent on the promised day' },
      { name: 'Scrap against a standard', fact: 'The standard allows some scrap, and as long as it is kept, the report shows no loss.', why: 'The waste is hidden inside the standard, so nobody looks for its cause', instead: 'all scrap in rupees, compared with last month and with nil' },
    ],
    late: 'The report on a quarter has ninety tables and arrives when the next one is half over.', lateCure: 'a few figures each week, chosen by those who use them',
    waste: 'Two clerks check each bill for pig iron against three papers, though the supplier has made no mistake in two years.', wasteCure: 'With such a sure supplier, a check of single bills now and then is enough',
    blame: 'The report ends with a list of “those responsible” for each difference.', blameCure: 'look for the cause of a difference on the spot, with foundry and turning shop together',
    low: 'Finished pumps stand in one row that can be counted at a glance.', high: 'Small parts for old pumps lie in boxes without labels.',
    flow: 'share of pumps sent on the promised day', room: 'free time in foundry, turning shop and assembly', money: 'value of the stock beside the profit of the week',
  },
  {
    firm: 'Oviya Printing', what: 'prints menus and leaflets',
    change: 'Each customer now has one team, from the first call to the delivery. Most leaflets leave on the day after the order.',
    signs: [
      { name: 'Cost of each job', fact: 'Each job gets a card on which every minute is noted. The card is often finished after the leaflet has left.', why: 'The card costs time and comes too late to change anything', instead: 'the cost of the team for the week, with the number of jobs sent' },
      { name: 'Length of a run', fact: 'The printing press is judged by the length of its runs, so short jobs wait until a long run is possible.', why: 'Customers want their leaflets on the next day. The wait costs their trust and shows in no report', instead: 'hours from order to delivery' },
      { name: 'Sales office as overhead', fact: 'People of the sales office who work for one team only are still booked as general overhead.', why: 'These people belong to the team. As overhead, their cost is spread over jobs that they never see', instead: 'their pay as a direct cost of the team' },
    ],
    late: 'Teams learn the cost of a job after the bill has been sent.', lateCure: 'a guide for prices that the team has at hand during the first call',
    waste: 'The cards are typed in twice, once for pay and once for cost.', wasteCure: 'Pay can follow from presence. The second typing, and later the card itself, can go',
    blame: 'A typist who asked why the cards are typed twice was told to mind the typing.', blameCure: 'take such questions as a gift and work on them together with those who do the work',
    low: 'Finished leaflets leave within a day, so none are in stock.', high: 'Special paper for jobs of former customers fills the cellar.',
    flow: 'share of leaflets that leave on the day after the order', room: 'time that the press loses by changes of paper and ink', money: 'sales of a team less paper, pay and all its other costs',
  },
  {
    firm: 'Pallavi Dental', what: 'makes crowns and bridges for dentists',
    change: 'Moulding, baking and polishing now stand side by side. A crown takes two days, in place of nine.',
    signs: [
      { name: 'Load of the oven', fact: 'The oven is judged by how full it is, so crowns wait until a load is complete.', why: 'A full oven looks cheap, but the dentist and the patient wait', instead: 'hours that a crown waits before the oven' },
      { name: 'Hours of idle people', fact: 'As the work flows better, people have an hour to spare each day. The report calls it idle time and asks for fewer people.', why: 'The hour is the gain of the change. Whoever loses a colleague for it will not help with the next change', instead: 'free time shown as room for new orders or training' },
      { name: 'Cost of a crown by its hours', fact: 'Each crown carries general cost by the hours of handwork. Crowns milled by a machine therefore look almost free.', why: 'The machine is dear, but has few hours of handwork, so handmade crowns carry its cost', instead: 'one cost for the stream, with the machine as its direct cost' },
    ],
    late: 'The laboratory hears in the yearly talk with the owner whether it has earned anything.', lateCure: 'a plain statement each week, in words that the laboratory uses',
    waste: 'For each crown, seven slips are signed and filed, and nobody has ever looked for one.', wasteCure: 'The firm should ask for each slip who needs it, for example by law. What nobody needs can go',
    blame: 'When a crown comes back, the report names the person who polished it.', blameCure: 'follow the way of the crown together, as the cause may lie in the moulding or the baking',
    low: 'Crowns are sent as soon as they are polished.', high: 'Blocks of ceramic are kept in three rooms, and some are out of date.',
    flow: 'share of crowns that need no second work', room: 'free time of people and oven', money: 'cost of a crown sent, on average for the week',
  },
];

interface Part { ask: string; title: string; points: string[]; guide: [string, string, string] }
const SECOND: Record<'rules' | 'box' | 'stock', (x: Case) => Part> = {
  rules: (x) => ({
    ask: '(b) Hold the work of the accounts department against the three principles of lean accounting. For each, name a sign from the case and a remedy. (3 marks)',
    title: '(b) Three principles',
    points: [
      `**Customer value.** ${x.late} Users inside the firm get their figures too late to act. Remedy: ${x.lateCure}.`,
      `**Continuous improvement.** ${x.waste} This is waste in the work of accounting itself. ${x.wasteCure}.`,
      `**Respect for people.** ${x.blame} In this way, nobody will say what goes wrong, and the cause stays hidden. Better: ${x.blameCure}.`,
    ],
    guide: ['Customer value: information too late for its users, with a remedy', 'Continuous improvement: waste in accounting itself, with a remedy', 'Respect for people: blamed or not heard, with a remedy'],
  }),
  box: (x) => ({
    ask: '(b) The firm wants a box score for its value stream. Name its three parts and one figure for each that fits **this** firm. Why do the three belong side by side? (3 marks)',
    title: '(b) A box score',
    points: [
      `**Operational part:** ${x.flow}. **Capacity part:** ${x.room}. **Financial part:** ${x.money}.`,
      '**Why side by side.** A change often shows in the first part at once, then as free time in the second, and in money only when this time is used. Whoever sees the money alone may stop a good change too early.',
      '**How to use it.** One column shows today, one the state after the next change, and one the aim. The people of the stream see it each week at their place of work.',
    ],
    guide: ['Three parts, each with a figure that fits the case', 'Flow first, then free time, then money', 'Today, next state and aim, seen weekly by the people of the stream'],
  }),
  stock: (x) => ({
    ask: '(b) A young accountant says: “Lean accounting needs no stock records. Let us drop them all tomorrow.” What can go now, what must stay for the time being, and what always remains? (3 marks)',
    title: '(b) Which stock records can go?',
    points: [
      `**Can go now.** ${x.low} What is out so soon or can be seen at a glance needs no entry for each movement.`,
      `**Must stay for now.** ${x.high} Here, records are still the only control. First this stock must be cut and put in order. A transaction elimination matrix can lay down which entry goes at which stage.`,
      '**Always remains.** The accounts for owners and tax need a value for stock at the end of the year. When stock is low, a count and a simple method are enough.',
    ],
    guide: ['Finished goods: low and in plain sight, so entries can go', 'Stock that is large or not in order: records stay until it is under control', 'A value of stock for owners and tax remains, by a simple method'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const kind = rng.pick(['rules', 'box', 'stock'] as const);
  const signs = rng.shuffle(x.signs);
  const b = SECOND[kind](x);
  return {
    prompt: {
      text: `${x.firm} ${x.what} and has turned to lean work. ${x.change} ${x.low} ${x.high}\n\nThe reports are still those of former years. ${signs.map((s) => s.fact).join(' ')}\n\n${x.late} ${x.waste} ${x.blame}\n\n(a) Name the three measures in the second paragraph that do not fit lean work. Say for each why it misleads **here** and what should take its place. Why were such reports once useful? (4 marks)\n${b.ask}`,
    },
    conventions: ['No calculations are needed.'],
    checkpoints: [],
    answer: [
      {
        text: [
          '**(a) Three measures that do not fit**',
          ...signs.map((s, i) => `${i + 1}. **${s.name}.** ${s.why}. In its place: ${s.instead}.`),
          '**Why they were once useful.** They come from a time of large lots and much stock. Then each step was run for itself, and a busy step with a low cost seemed to be good for the whole. In lean work, the whole way to the customer counts.',
        ].join('\n'),
      },
      { text: [`**${b.title}**`, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      ...signs.map((s) => step(1, `${s.name}: why it misleads here, and ${s.instead}`)),
      step(1, 'Such reports fit large lots, much stock and steps that are run each for itself'),
      ...b.guide.map((g) => step(1, g)),
    ],
    watch: [
      'Do not only say that a measure is old. Show what people would do in this firm in order to look good.',
      'Use the words of the case. An answer that would fit any firm earns little.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => s.checkpoints.length === 0 && s.answer.length === 2
  && CASES.some((x) => s.prompt.text.startsWith(x.firm) && [x.late, x.waste, x.blame, x.low, x.high, ...x.signs.map((g) => g.fact)].every((f) => s.prompt.text.includes(f)) && x.signs.every((g) => (s.answer[0]?.text ?? '').includes(g.instead)));

export const reportsUnit = unitsFor('K07')(4, 'New work, old reports', 'Three measures that hold lean work back, and a second question on principles, the box score or stock records', { build, verify });
