/** S05.d4: what has to be settled before the heads of centres are judged by EVA; then what the charge changes, its limits, how daily work is linked with it, or economic against accounting profit. */
import { sceneUnit, type Part } from './S01.kit';

type Driver = readonly [who: string, driver: string, why: string];
interface Case {
  name: string;
  opening: string;
  /** What the heads cannot decide on so far, what they share, where risks differ, and what the board wants to do with the figure. */
  lack: string;
  lackDo: string;
  shared: string;
  sharedDo: string;
  risk: string;
  calm: string;
  bold: string;
  /** Capital that is wasted today, and a step a head will take once it costs something. */
  waste: string;
  after: string;
  weak: string;
  weakDo: string;
  /** What a head might cut to look good, and what it would harm. */
  cut: string;
  harm: string;
  /** Three groups of staff with a driver each. */
  drivers: readonly [Driver, Driver, Driver];
}

const CASES: Case[] = [
  {
    name: 'Amaltas Hotels',
    opening: 'Amaltas Hotels runs two old city houses and a new camp in the mountains. The heads set prices and hire staff, but the head office buys all furniture. A laundry serves all three houses, and nobody is charged for its machines. The city houses are full all year, while the camp depends on snow. The spare rooms of one city house are filled with unused beds. The board has always praised the house with the highest profit. Now it wants to judge the heads by economic value added (EVA).',
    lack: 'the head office buys all furniture', lackDo: 'let the heads decide on it within a yearly sum', shared: 'the machines of the laundry', sharedDo: 'charge them by the kilograms washed for each house', risk: 'the camp depends on snow', calm: 'the city houses', bold: 'the camp',
    waste: 'unused beds fill the spare rooms', after: 'sell the beds and let the rooms to guests', weak: 'the house with the highest profit may also be the one with the most capital', weakDo: 'compare each profit with what the capital of the house costs',
    cut: 'the training of cooks', harm: 'guests would notice it in later years',
    drivers: [['Reception', 'nights on which a room stands empty', 'each night sold adds profit without new capital'], ['Kitchen', 'food thrown away per guest', 'less waste lowers cost at once'], ['Housekeeping', 'sets of linen per bed', 'fewer sets in the cupboard tie up less capital']],
  },
  {
    name: 'Brahmani Tools',
    opening: 'Brahmani Tools has a spanner works, a repair service and a young team that develops robots. The heads decide on staff and prices, but machines are bought by a committee without them. All three use one test hall, and no one pays for it. Spanners sell steadily, whereas nobody knows whether the robots will ever sell. In the spanner works, steel for eight months lies in the yard. So far a head was praised when sales grew. The board now wants to judge the heads by economic value added (EVA).',
    lack: 'machines are bought by a committee without the heads', lackDo: 'give the heads a seat and a vote on machines for their centres', shared: 'the test hall', sharedDo: 'charge it by the hours booked', risk: 'nobody knows whether the robots will sell', calm: 'spanners', bold: 'robots',
    waste: 'steel for eight months lies in the yard', after: 'order steel in smaller lots', weak: 'growing sales may have needed so much capital that nothing is gained', weakDo: 'ask what remains after the charge for the new capital',
    cut: 'the tests of new robots', harm: 'the products of the coming years would be missing',
    drivers: [['Purchase', 'days of steel in the yard', 'each day fewer sets capital free'], ['Workshop', 'spanners that must be made again', 'less scrap lowers cost'], ['Repair service', 'days until a bill is sent', 'customers pay sooner if the bill comes sooner']],
  },
  {
    name: 'Chinar Books',
    opening: 'Chinar Books has a school book centre, a novel centre and a shop on the internet. The heads choose titles and prices, but the finance director alone decides how many copies are printed. One warehouse serves all, and its capital appears in no report. School books are ordered years ahead, while a novel may fail completely. In the warehouse lie 40,000 copies of novels that nobody has asked for in years. Until now the board has compared the accounting profits. It wishes to go over to economic value added (EVA).',
    lack: 'the finance director alone decides on the number of copies', lackDo: 'leave the number to the heads, who know their readers', shared: 'the warehouse', sharedDo: 'charge it by the shelves in use', risk: 'a novel may fail completely', calm: 'school books', bold: 'novels',
    waste: '40,000 copies lie unsold in the warehouse', after: 'print fewer copies and reprint when a title sells', weak: 'accounting profits do not show what the copies in the warehouse cost each year', weakDo: 'take off a charge for the capital in stock',
    cut: 'the search for new authors', harm: 'there would be no new titles in three years',
    drivers: [['Editors', 'copies left after one year, per title', 'fewer unsold copies tie up less capital'], ['Warehouse', 'books damaged in handling', 'each damaged book is lost profit'], ['Internet shop', 'days until buyers pay', 'quicker payment sets capital free']],
  },
  {
    name: 'Devika Dairy',
    opening: 'Devika Dairy has a milk centre, a cheese centre and a team that builds up sales abroad. The heads settle recipes and prices, but the managing director alone grants credit to buyers. All use the same lorries, and their capital is charged to nobody. Milk sells every day, whereas sales abroad may be stopped by a new rule at any time. Half the lorries stand still on three days a week. The firm has so far looked at profit per litre. From April the heads are to be judged by economic value added (EVA).',
    lack: 'the managing director alone grants credit to buyers', lackDo: 'let the heads grant credit up to a limit', shared: 'the lorries', sharedDo: 'charge them by the kilometres driven for each centre', risk: 'a new rule may stop sales abroad at any time', calm: 'milk', bold: 'sales abroad',
    waste: 'half the lorries stand still on three days a week', after: 'plan the trips together and sell some lorries', weak: 'profit per litre says nothing about lorries, stocks and unpaid bills', weakDo: 'add the cost of the capital that stands behind each litre',
    cut: 'the care of the cooling machines', harm: 'the machines would break down after a few years',
    drivers: [['Drivers', 'kilometres driven without a load', 'full trips need fewer lorries'], ['Cheese makers', 'days that cheese ripens beyond need', 'shorter storage ties up less capital'], ['Sales staff', 'bills open for more than 30 days', 'less capital lies with the buyers']],
  },
  {
    name: 'Ekta Clinics',
    opening: 'Ekta Clinics runs a dental clinic, an eye clinic and a new centre for sleep research. The heads hire staff and set fees, but the owner alone decides on equipment. They share a scanner, which is charged to no one. Patients come to the dentist in good and bad years, while the sleep centre lives on projects that may end. In the eye clinic two old laser machines gather dust. The owner has judged the heads by the number of patients. A friend has now recommended economic value added (EVA).',
    lack: 'the owner alone decides on equipment', lackDo: 'let the heads propose and answer for equipment', shared: 'the scanner', sharedDo: 'charge it by the scans made for each clinic', risk: 'the sleep centre lives on projects that may end', calm: 'the dental clinic', bold: 'the sleep centre',
    waste: 'two old laser machines gather dust', after: 'sell the machines that nobody uses', weak: 'a high number of patients may come with a loss, or with far too much equipment', weakDo: 'look at what remains after all costs, capital included',
    cut: 'courses for the nurses', harm: 'mistakes would become more frequent later on',
    drivers: [['Front desk', 'appointments that are not kept', 'a filled hour earns fees with the same equipment'], ['Nurses', 'material that expires unused', 'smaller stocks cost less'], ['Accounts office', 'days until insurers pay', 'capital comes back sooner']],
  },
  {
    name: 'Falguni Fashion',
    opening: 'Falguni Fashion has a uniform centre, a party dress centre and a chain of shops. The heads decide on designs and prices, but the founder signs every order for cloth. All centres use one cutting hall, whose capital is mentioned nowhere. Uniforms are sold on contracts for five years, whereas party dresses may be out of fashion in a month. The shops hold twelve sizes of each dress, though six of them hardly ever sell. The founder has always looked at the profit margin. A new director proposes economic value added (EVA).',
    lack: 'the founder signs every order for cloth', lackDo: 'let the heads order cloth within a budget', shared: 'the cutting hall', sharedDo: 'charge it by the hours used', risk: 'party dresses may be out of fashion in a month', calm: 'uniforms', bold: 'party dresses',
    waste: 'the shops hold six sizes that hardly ever sell', after: 'keep the rare sizes in one place only', weak: 'a high margin helps little if the dresses hang in the shops for months', weakDo: 'charge for the capital in the dresses for as long as they hang there',
    cut: 'the design of next year’s dresses', harm: 'the shops would have nothing new to show',
    drivers: [['Cutters', 'cloth left over per dress', 'less cloth per dress lowers cost'], ['Shops', 'weeks that a dress hangs before it is sold', 'a quicker sale sets capital free'], ['Purchase', 'days between delivery of cloth and cutting', 'cloth that waits ties up money']],
  },
];

const settle = (c: Case): Part => ({
  ask: `(a) What has to be settled at ${c.name} before the heads can fairly be judged by EVA? Explain four points. (4 marks)`,
  title: '(a) Four things to settle first',
  points: [
    `**Authority over sales, costs and capital.** EVA depends on all three. At present ${c.lack}. The board should ${c.lackDo}, or leave this part out when it judges a head.`,
    `**Which capital belongs to which centre.** Capital used by one centre alone is easy to assign. What several use together, here ${c.shared}, needs a rule. A fair one is to ${c.sharedDo}.`,
    `**The rate of the cost of capital.** It must cover lenders and owners. As ${c.risk}, one rate for all would be unfair: ${c.bold} should bear a higher rate than ${c.calm}.`,
    '**One figure for the head and one for the centre.** The head answers only for what the head can influence. The board, however, needs the full figure with all costs and capital when it decides on the future of a centre.',
  ],
  guide: ['Authority over sales, costs and capital, with the gap in this firm', 'Capital assigned, with a rule for what is shared', 'A rate that covers all capital and fits the risk', 'A figure for the head apart from that for the centre'],
});

const seconds: ((c: Case) => Part)[] = [
  (c) => ({
    ask: '(b) What will change when capital is charged for? Explain three points with examples from this firm. (3 marks)',
    title: '(b) What the charge changes',
    points: [
      `**Waste of capital becomes visible.** Today ${c.waste}, and no report mentions this. With a charge, the head will soon ${c.after}, as this raises EVA without any new sale.`,
      `**The test becomes harder and fairer.** So far ${c.weak}. EVA shows whether a centre earns more than its capital could earn elsewhere at the same risk.`,
      `**New money goes to the right place.** A head will ask for capital only if the plan earns more than the charge. This holds for ${c.shared} too: nobody will ask for more just because the use seems to be free.`,
    ],
    guide: ['Idle capital becomes visible, with an example', 'A harder test than the measure used so far', 'Capital asked for only where it earns its cost'],
  }),
  (c) => ({
    ask: '(b) Discuss three limits of EVA as the only measure for the heads, with a remedy for each. (3 marks)',
    title: '(b) Three limits and their remedies',
    points: [
      `**It covers one year.** A head could cut ${c.cut} to raise this year’s EVA, but ${c.harm}. Remedy: spread such costs over several years, or pay a part of the bonus later.`,
      `**It moves with things that no head decides on.** If interest rises, EVA falls in every centre. Remedy: show the effect of the rate on its own line, and judge a head by profit and by the amount of capital.`,
      `**It says nothing to people in daily work.** Few of them can influence the figure as a whole. Remedy: give each group a driver of its own, for example ${c.drivers[0][1]}.`,
    ],
    guide: ['One year only, with a remedy', 'Effects outside control, with a remedy', 'Too far from daily work, with a remedy'],
  }),
  (c) => ({
    ask: `(b) Name a driver of EVA for each of these three groups, and explain how it moves EVA: ${c.drivers.map(([who]) => who.charAt(0).toLowerCase() + who.slice(1)).join(', ')}. (3 marks)`,
    title: '(b) Drivers for three groups',
    points: c.drivers.map(([who, driver, why]) => `**${who}: ${driver}.** The group sees this figure every week and can act on it. It moves EVA because ${why}.`),
    guide: c.drivers.map(([who, driver]) => `${who}: ${driver}, or another fitting driver`),
  }),
  (c) => ({
    ask: `(b) Distinguish economic from accounting profit, and explain two advantages of EVA over accounting profit for ${c.name}. (3 marks)`,
    title: '(b) Economic and accounting profit',
    points: [
      '**Two kinds of profit.** Accounting profit still contains the normal return, which the owners could have had elsewhere at the same risk. Economic profit is what remains after this return too has been taken off. A firm can thus show an accounting profit and yet have an economic loss.',
      `**A harder test.** Many units that show a profit no longer do so once they pay for their capital. ${c.name} would see which of its centres truly create value.`,
      `**Better use of capital.** Accounting profit makes no charge for the owners’ money, so waste stays hidden. Here ${c.waste}. EVA charges for this, and capital can move to where it earns more.`,
    ],
    guide: ['Economic profit = accounting profit less the normal return on the owners’ capital', 'A harder test: a profit in the accounts may not cover the cost of capital', 'Better use of capital, with an example'],
  }),
];

export const theoryUnit = sceneUnit<Case>('S05', 4, {
  title: 'Before heads are judged by EVA',
  asks: 'What must be settled first, and one question on effects, limits, drivers or economic profit',
  scenes: CASES,
  opening: (c) => c.opening,
  first: settle,
  seconds,
  own: (c) => [c.lackDo, c.sharedDo, c.bold],
  watch: [
    'Take each point from the case. “The heads need authority” earns little if you do not say what is missing here.',
    'Keep the person and the centre apart in every sentence.',
    'A driver must be something that the group can influence and count.',
  ],
});
