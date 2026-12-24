/**
 * S05 Responsibility accounting driven by EVA: the topic pack. Paper 12 teaches how the figure is worked out for a
 * firm; here it steers the parts of a firm: economic profit, EVA centres, what a head controls, shared capital, the
 * change from year to year, drivers for daily work, and the sharing out of capital.
 */
import { eva } from '@/engine/costing/divisions';
import { formatRupees as r } from '@/engine/math/money';
import { evaChange, shareByUse } from '@/engine/operations/valuecentres';
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';

const T = 'S05';
const LAKH = 1_00_000;

const concepts: Concept[] = [
  { id: 'c1', title: 'Accounting profit and economic profit', oneLiner: 'Accounting profit contains the normal return on capital; economic profit is the pure surplus above it.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'From a centre to an EVA centre', oneLiner: 'Only a head with a say over sales, costs and capital can answer for economic value added.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The head and the unit', oneLiner: 'Judge the head by what the head controls, and the unit by all that it uses.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'EVA of centres and of the firm', oneLiner: 'Charge shared capital by use; take off the head office before you speak of the whole firm.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Why EVA has changed', oneLiner: 'Three effects add up to the change: profit, amount of capital, and rate.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Drivers for daily work', oneLiner: 'Waste, days of stock, days of credit and idle machines are EVA in words that everyone can use.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Sharing out capital', oneLiner: 'Capital goes where it adds most above its cost; the measure also shapes what heads propose.', links: ['c6', 'c1'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ lakh

export const FIRM = { rate: 12, store: 80, area: [1, 3] as const, own: [160, 180] as const, nopat: [30, 27] as const, head: { cost: 2, capital: 10 }, next: { nopat: 33, capital: 200, rate: 12.5 } };
export function revathi() {
  const store = shareByUse(FIRM.store, FIRM.area);
  const capital = FIRM.own.map((c, i) => c + (store[i] as number)) as [number, number];
  const value = capital.map((c, i) => eva(FIRM.nopat[i] as number, c, FIRM.rate)) as [number, number];
  const headCharge = (FIRM.head.capital * FIRM.rate) / 100;
  const firm = value[0] + value[1] - FIRM.head.cost - headCharge;
  const change = evaChange({ nopat: FIRM.nopat[0], capital: capital[0], rate: FIRM.rate }, FIRM.next);
  return { store, capital, value, headCharge, firm, change };
}
const K = revathi();
/** An amount in ₹ lakh, without a trace of binary arithmetic. */
const l = (x: number) => String(Math.round(x * 100) / 100).replace('-', '−');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: `The Juices centre of Revathi Foods has an EVA of −₹ ${l(-K.value[1])} lakh. Suppose the board had ordered the cold store against the advice of its head. Without the share of the store its EVA would be ₹ ${l(eva(FIRM.nopat[1], FIRM.own[1], FIRM.rate))} lakh. What is the best way to use the two figures?`,
    hints: ['One figure is about the centre, the other about a person.'],
    working: `With the store: 27 − 12% of 240 = −1.8. Without it: 27 − 12% of 180 = 5.4.`,
    explanation: 'The head answers for ₹ 5.4 lakh. The board looks at −₹ 1.8 lakh when it asks whether Juices earns its place in the firm.',
    choices: [
      ['−₹ 1.8 lakh for both, as there can be one truth only', 'Judged the head by a decision of the board.', 'The head had advised against the store.', 'key'],
      ['₹ 5.4 lakh for both, as the store was a mistake', 'Left the store out for the firm too.', 'The store is there and costs money. The board must count it.'],
      '₹ 5.4 lakh for the head, −₹ 1.8 lakh for the centre',
      ['−₹ 1.8 lakh for the head, ₹ 5.4 lakh for the centre', 'Exchanged the two.', 'The narrower figure belongs to the person.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the Snacks centre, buyers owe ${r(30 * LAKH)} on average and pay after 60 days. A phone call to each buyer would bring this down to 40 days, at the same sales. What is this worth in EVA each year, if capital costs 12%?`,
    conventions: ['The calls cost nothing extra. The capital set free is paid back.'],
    hints: ['How much capital is set free if buyers pay after 40 days instead of 60?'],
    working: `30 lakh × 20 ÷ 60 = 10 lakh set free. 12% of ${r(10 * LAKH)} = ${r(1_20_000)}.`,
    explanation: `A third of the unpaid bills falls away, ${r(10 * LAKH)}. The centre saves the charge on it, ${r(1_20_000)} a year.`,
    choices: [
      ['₹ 10,00,000', 'Took the capital set free for a yearly gain.', 'The sum is set free once. Each year only its cost is saved.', 'key'],
      ['₹ 2,40,000', 'Took the bills that remain.', '₹ 20,00,000 are still owed. The gain comes from the ₹ 10,00,000 that are not.'],
      '₹ 1,20,000',
      ['₹ 3,60,000', 'Charged for all unpaid bills.', 'Buyers still take 40 days.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two kinds of profit in one figure**',
      'Accounting profit mixes two things: the **normal return** on capital, which the owners could have had elsewhere at the same risk, and the pure surplus above it. Only the surplus is **economic profit**, also called economic rent.',
      '',
      '**Economic profit = accounting profit − normal return on the owners’ capital**',
      '',
      'Economic value added (EVA) is the best-known measure of it. Paper 12 shows how it is worked out: operating profit after tax (NOPAT) less capital employed × weighted average cost of capital (WACC). It has two advantages over accounting profit:',
      '- **A harder test.** Many units that show a profit no longer do so once their capital is paid for.',
      '- **Better use of capital.** The charge makes visible which businesses need much capital and whether they earn it.',
      '',
      '**Responsibility accounting** reports results by the person who answers for them. Driven by EVA, it asks each head: what did you earn, and what did the capital in your hands cost? This is fair only if the head has a say over **sales, costs and capital**. The head of a cost centre can still help, through **drivers** such as less waste and smaller stocks.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Revathi Foods',
    md: [
      `Revathi Foods has two centres. Capital costs ${FIRM.rate}%. They share a cold store worth ₹ ${FIRM.store} lakh, of which Snacks uses a quarter and Juices three quarters. All amounts in the table are in ₹ lakh.`,
      '',
      `**The whole firm.** The head office costs ₹ ${FIRM.head.cost} lakh after tax and uses capital of ₹ ${FIRM.head.capital} lakh, on which the charge is ₹ ${l(K.headCharge)} lakh. EVA of the firm: ${l(K.value[0])} − ${l(-K.value[1])} − ${FIRM.head.cost} − ${l(K.headCharge)} = **₹ ${l(K.firm)} lakh**.`,
      '',
      '**What do we learn?** Both centres show a profit. Juices, however, does not earn what its capital costs, mainly because it needs so much of the cold store.',
    ].join('\n'),
    table: {
      caption: 'EVA of the two centres (₹ lakh)',
      head: ['Line', 'Snacks', 'Juices'],
      rows: [
        ['Operating profit after tax', ...FIRM.nopat.map(l)],
        ['Capital used by the centre alone', ...FIRM.own.map(l)],
        ['Share of the cold store', ...K.store.map(l)],
        ['Capital employed', ...K.capital.map(l)],
        [`Charge at ${FIRM.rate}%`, ...K.capital.map((c) => l((c * FIRM.rate) / 100))],
        ['**EVA**', ...K.value.map((v) => `**${l(v)}**`)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Why has EVA changed? Snacks one year later',
    steps: [
      { title: 'The facts', md: `Profit after tax rises from ₹ ${FIRM.nopat[0]} lakh to ₹ ${FIRM.next.nopat} lakh, capital from ₹ ${l(K.capital[0])} lakh to ₹ ${FIRM.next.capital} lakh, and the rate from ${FIRM.rate}% to ${FIRM.next.rate}%.` },
      { title: 'Effect of the profit', md: `${FIRM.next.nopat} − ${FIRM.nopat[0]} = **+${l(K.change.profit)}**.` },
      { title: 'Effect of the capital', md: `The additional ₹ ${FIRM.next.capital - K.capital[0]} lakh at last year’s rate: ${FIRM.rate}% of ${FIRM.next.capital - K.capital[0]} = **${l(K.change.capital)}**.` },
      { title: 'Effect of the rate', md: `Half a point on all the capital of this year: 0.5% of ${FIRM.next.capital} = **${l(K.change.rate)}**.` },
      { title: 'Together', md: `${l(K.change.profit)} − ${l(-K.change.capital)} − ${l(-K.change.rate)} = **${l(K.change.total)}**. EVA falls from ${l(K.value[0])} to ${l(K.value[0] + K.change.total)}, although profit has grown by a tenth. The head answers for the first two effects. The rate is set by the market and the finance department.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Drivers: EVA in the words of the shop floor**',
      '- **Profit:** waste per piece, price per hour of repair, lorries that come back full.',
      '- **Capital that stays for years:** idle machines, empty halls, one crane for two centres.',
      '- **Capital in daily business:** days of stock, days until buyers pay, days until suppliers are paid.',
      '',
      '**Sharing out capital**',
      'A plan adds value if it earns more than its capital costs. If capital is **limited**, look for the set of plans that adds most EVA with the money there is. The highest rate can mislead, as a small plan may keep a larger and better one out. The largest profit can mislead, as it may need too much capital. And past results do not decide: what counts is what the **new** money will earn.',
      '',
      '**Points to watch**',
      '- One year is short. Stopping research raises EVA today and harms tomorrow. Spread such costs, or hold back a part of the bonus.',
      '- A charge that is set too high keeps good plans away. Centres with different risks may need different rates.',
      '- A fee for assets that are lent keeps one centre from hoarding what another needs.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why charge a centre for money that never leaves the firm?**',
      'What costs nothing is wasted. If halls, stocks and credit to buyers are free of charge, each head will ask for more of them. The charge puts to each head the question that owners ask: does this money earn more here than elsewhere? So thousands of small decisions move in the same direction, and nobody has to give an order.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Economic profit', 'Accounting profit − normal return on the owners’ capital. Also called economic rent.', 'Profit ₹ 9 lakh, normal return ₹ 7 lakh: ₹ 2 lakh.', 'Taking the whole accounting profit for a surplus.'),
  card('c1', 'Normal return', 'What the capital could earn elsewhere at the same risk.', '12% of ₹ 50 lakh = ₹ 6 lakh.', 'Thinking that the owners’ money costs nothing.'),
  card('c1', 'Two advantages of economic profit', 'It is a harder test for managers, and it helps to share out capital among businesses.', 'A steel works with a profit, but below the cost of its capital.', 'Thinking that it is only another way of writing profit.'),
  card('c2', 'EVA centre', 'A unit whose head has a say over sales, costs and capital and answers for economic value added.', 'A hotel whose head decides on prices, staff and rebuilding.', 'Judging a head by EVA who may not decide on capital.'),
  card('c2', 'How can a cost centre support EVA?', 'Through drivers: less waste, smaller stocks, machines in full use.', 'A works that needs three days for half-finished goods instead of nine.', 'Charging it for prices that others set.'),
  card('c3', 'Head or unit?', 'Head: only what the head controls. Unit: all costs and capital that it causes or uses.', 'An office block moved in by the board counts for the unit and not for its head.', 'Using one figure for both.'),
  card('c3', 'What stays out of the head’s figure', 'Head office costs, assets assigned from above, tax rate and cost of capital as a rate.', 'A fall of EVA because the rate rose from 10% to 12%.', 'Blaming the head for the rate.'),
  card('c4', 'Shared capital', 'Charge it to the centres by use where this can be measured.', 'Cold store ₹ 80 lakh, used 1 : 3: ₹ 20 lakh and ₹ 60 lakh.', 'Splitting it in halves, or charging nobody.'),
  card('c4', 'EVA of the firm', 'Sum of the EVAs of the centres − cost of the head office after tax − charge for its capital.', `${l(K.value[0])} − ${l(-K.value[1])} − ${FIRM.head.cost} − ${l(K.headCharge)} = ${l(K.firm)}.`, 'Adding up the centres and stopping there.'),
  card('c5', 'Three effects in a change of EVA', 'Profit: new − old. Capital: change × old rate. Rate: change × new capital.', '+3 − 2.4 − 1 = −0.4.', 'Mixing the old and the new base.'),
  card('c5', 'Profit up, EVA down', 'It happens if the charge for new capital or a higher rate takes more than the additional profit.', 'Profit up by a tenth, EVA from 8.4 to 8.', 'Praising growth without asking for its price.'),
  card('c5', 'Level or change of EVA?', 'The level tells whether a unit adds value. The change tells more about the work of this year.', 'From −30 to −12: still negative, but a gain of 18.', 'Rewarding a head for a level that was inherited.'),
  card('c6', 'Value of fewer days of stock', 'Days saved × stock per day × cost of capital, each year.', '20 days × ₹ 50,000 × 12% = ₹ 1,20,000.', 'Taking the capital set free for a yearly gain.'),
  card('c6', 'Value driver', 'Something in daily work that moves EVA and that people can influence.', 'Days until buyers pay.', 'Telling packers to “raise EVA”.'),
  card('c7', 'Limited capital', 'Choose the set of plans that adds most EVA within the sum, each plan in full.', 'Two plans of ₹ 50 lakh can beat one of ₹ 60 lakh.', 'Taking the highest rate first without a check.'),
  card('c7', 'Charge above the true cost of capital', 'It keeps away plans that would add value.', 'Cost 12%, charge 20%: a plan with 16% is not proposed.', 'Thinking that a higher charge is always safer.'),
  card('c7', 'EVA covers one year', 'Stopping research raises it today. Spread such costs or hold back a part of the bonus.', 'A head who retires next year stops all tests.', 'Trusting one figure alone.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: `Two bakeries without loans each show a profit after tax of ${r(8 * LAKH)}. The owners of Usha Bakery have put ${r(40 * LAKH)} into it, those of Vani Bakery ${r(80 * LAKH)}. At the same risk, 12% could be earned elsewhere. Which statement is right?`,
    hints: ['Take the normal return off each profit.'],
    working: `Usha: 8 − 12% of 40 = 8 − 4.8 = 3.2. Vani: 8 − 12% of 80 = 8 − 9.6 = −1.6 (₹ lakh).`,
    explanation: `Usha has an economic profit of ${r(3_20_000)}. Vani falls short of the normal return by ${r(1_60_000)}.`,
    choices: [
      ['Both do equally well, as their profit is the same', 'Compared accounting profits.', 'Vani needs twice as much capital for the same profit.', 'key'],
      'Usha makes an economic profit, Vani an economic loss',
      ['Vani does better, as it is the larger firm', 'Took size for success.', 'More capital means a higher normal return to be earned first.'],
      ['Both make an economic loss, as 12% is a high rate', 'Did not work it out.', 'Usha earns 20% on its capital, well above 12%.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `The profit after tax of a centre rises by ${r(5 * LAKH)}. Its capital grows by ${r(50 * LAKH)}, and the cost of capital stays at 12%. What happens to its EVA?`,
    hints: ['What does the additional capital cost each year?'],
    working: `Profit +5. Capital: 12% of 50 = 6. Together −1 (₹ lakh).`,
    explanation: `The new capital costs ${r(6 * LAKH)} and has brought only ${r(5 * LAKH)}. EVA falls by ${r(1 * LAKH)}.`,
    choices: [
      ['It rises by ₹ 5,00,000', 'Looked at the profit only.', 'The new capital must be paid for too.', 'key'],
      ['It falls by ₹ 6,00,000', 'Looked at the charge only.', 'The profit has risen as well.'],
      ['It falls by ₹ 45,00,000', 'Took the capital off the profit.', 'Only the yearly cost of the capital is charged.'],
      'It falls by ₹ 1,00,000',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The head of a cinema decides on staff, snacks and advertising. The films, the ticket prices and the building are settled by the owner. The owner wants to judge the head by EVA. What should happen first?',
    hints: ['Which parts of EVA can the head influence at present?'],
    working: 'Costs: partly in the hands of the head. Sales (films, prices): no. Capital (building): no.',
    explanation: 'Either the head gets a say over sales and capital, or the head is judged by what is in the head’s hands, such as costs and income from snacks.',
    choices: [
      ['Nothing, as EVA is fair for the head of any unit', 'Overlooked the lack of control.', 'The head would answer for prices, films and a building that others chose.', 'key'],
      ['The cost of capital should be raised for the cinema', 'Changed the rate.', 'It does not give the head any more influence.'],
      'Give the head a say over prices, films and capital',
      ['The cinema should first show an accounting profit', 'Set a condition that is not needed.', 'The question is who decides, and not how large the profit is.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm has ₹ 100 lakh of capital, which costs 10%. Plan P needs ₹ 60 lakh and earns 16% after tax. Plans Q and R need ₹ 50 lakh each and earn 15% and 14%. Each plan is carried out in full or not at all, and capital that is not used costs nothing. Which choice adds most EVA?',
    hints: ['Work out the EVA of P alone, and of Q and R together.'],
    working: 'P: 6% of 60 = 3.6. Q: 5% of 50 = 2.5. R: 4% of 50 = 2. Q and R: 4.5 (₹ lakh). P and Q would need 110.',
    explanation: 'Q and R together use the whole ₹ 100 lakh and add ₹ 4.5 lakh. P has the highest rate, but leaves ₹ 40 lakh without use.',
    choices: [
      ['Plan P, as it has the highest rate', 'Went by the rate.', 'It adds ₹ 3.6 lakh and keeps both other plans out.', 'key'],
      'Plans Q and R together',
      ['Plans P and Q together', 'Went beyond the limit.', 'They need ₹ 110 lakh.'],
      ['Plan Q alone, as it is safe and cheap', 'Stopped too early.', 'There is enough money for R as well, and it adds ₹ 2 lakh.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: `Two centres report EVAs of ${r(6 * LAKH)} and ${r(4 * LAKH)}. The chair is pleased: “${r(10 * LAKH)} of new wealth!” The head office costs ${r(3 * LAKH)} a year after tax and works in a house worth ${r(80 * LAKH)}. Neither has been charged to anyone. Capital costs 10%. What is the EVA of the firm?`,
    hints: ['Two things have not been charged so far.'],
    working: '6 + 4 − 3 − 10% of 80 = 10 − 3 − 8 = −1 (₹ lakh).',
    explanation: `After the cost of the head office and of its house, ${r(1 * LAKH)} is missing. The firm as a whole has not added any value.`,
    choices: [
      [`${r(7 * LAKH)}`, 'Forgot the house.', 'Capital of ₹ 80,00,000 costs ₹ 8,00,000 a year, whoever sits in the house.', 'key'],
      [`${r(2 * LAKH)}`, 'Forgot the yearly cost of the head office.', 'The ₹ 3,00,000 have to be earned as well.'],
      [`${r(10 * LAKH)}`, 'Added up the centres and stopped.', 'Head office and house have not been paid for.'],
      `−${r(1 * LAKH)}`,
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'every head as an owner',
  cards: 'economic profit, centres and capital',
  know: { title: 'Know the ideas', from: ['true-of-economic-profit', 'economic-profit-of-a-firm', 'match-words-of-value', 'what-an-eva-centre-still-needs', 'pick-what-the-head-controls'] },
  easy: [1],
  guided: { title: 'EVA of a centre, step by step', from: ['from-the-centres-to-the-firm', 'centre-with-a-shared-warehouse', 'one-effect-in-the-change', 'value-of-fewer-days-of-stock'], hw: [2] },
  first: { title: 'Profit, centres and capital', from: ['normal-return-behind-two-profits', 'centre-with-a-shared-warehouse', 'from-the-centres-to-the-firm', 'tf-eva-centres', 'what-an-eva-centre-still-needs'], hw: [3] },
  second: { title: 'Changes and drivers', from: ['one-effect-in-the-change', 'value-of-fewer-days-of-stock', 'which-part-of-eva-does-it-move', 'eva-that-the-manager-controls', 'normal-return-behind-two-profits'] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Accounting profit', definition: 'Profit as the accounts show it: after interest on loans, but without a charge for the owners’ capital.' },
  { term: 'Economic profit', definition: 'The surplus after all inputs have been paid for, capital included. Also called economic rent.' },
  { term: 'Normal return', definition: 'What capital could earn elsewhere at the same risk.' },
  { term: 'Economic value added (EVA)', definition: 'Operating profit after tax less the cost of all capital employed.' },
  { term: 'NOPAT', definition: 'Net operating profit after tax: profit before interest, less the tax on it.' },
  { term: 'Weighted average cost of capital (WACC)', definition: 'The average cost of owners’ and lenders’ money, weighed by the amounts.' },
  { term: 'Responsibility centre', definition: 'A unit of a firm whose head answers for its results.' },
  { term: 'EVA centre', definition: 'A unit whose head answers for profit and for the cost of the capital used.' },
  { term: 'Traceable capital', definition: 'Capital that is used by one centre alone.' },
  { term: 'Shared capital', definition: 'Capital used by several centres together, charged to them by use.' },
  { term: 'Value driver', definition: 'Something in daily work that moves economic value added and that people can influence.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M8',
    unitTitle: 'Introduction to strategic management',
    title: 'Responsibility accounting driven by EVA',
    summary:
      'Accounting profit and economic profit; when a unit can be judged by economic value added; the figure for the head and the figure for the unit; shared capital and the whole firm; the change of EVA in three effects; drivers for daily work; and sharing out limited capital.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
