/**
 * K04 Re-engineering and supply chain management: the topic pack. Rules for a redrawn process, its time and cost, what the
 * gain is worth in cash, the flows and tools of a supply chain, stock against lost sales, and the cost of the whole chain.
 */
import { bestLevel, flowTime, levelCost, passes } from '@/engine/strategic/flow';
import { cardMaker, type WrittenQuestion } from '../C/costing.helpers';
import { definePack } from '../pack';
import { checksOf, theoryLadder, writtenOf } from '../S/S01.kit';
import type { Concept, LessonBlock, Question } from '../types';
import { twoWays } from './K04.drawing';

const T = 'K04';

const concepts: Concept[] = [
  { id: 'c1', title: 'Rules for a redrawn process', oneLiner: 'Results before tasks, one entry, decisions where the work is, parallel steps linked.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'A process in time and cost', oneLiner: 'Side by side, only the longest step counts. Cases that come back are worked on again.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'What the gain is worth', oneLiner: 'Free hours become cash only if a payment stops or other work is found.', links: ['c2', 'c1'] },
  { id: 'c4', title: 'Links, flows, push and pull', oneLiner: 'Goods, information and money flow along the chain. A forecast pushes, a sale pulls.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Tools of the chain', oneLiner: 'Cross-docking, vendor-managed stock, full loads, joint plans, labels, late finishing.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Stock against lost sales', oneLiner: 'Hold as much as gives the lowest sum of holding cost and lost contribution.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'The cost of the whole chain', oneLiner: 'Freight, stores, stock and lost sales together. A cost that moves is not a cost saved.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** The way of an order: hours of six steps, and the work on it. */
export const ORDER = { hours: [4, 10, 14, 8, 6, 12], orders: 24_000, minutes: [30, 15], back: [20, 4], rate: 300, system: 600_000, personHours: 1750, placed: 3 } as const;
const [enter, stock, credit, tour, packing] = ORDER.hours;
export const TIME = [ORDER.hours.reduce((a, b) => a + b, 0), flowTime([[enter], [stock, credit, tour], [packing]])] as const;
export const WORK = [0, 1].map((i) => ((ORDER.orders * ORDER.minutes[i as 0 | 1]) / 60) * passes(ORDER.back[i as 0 | 1]));
export const FREE = Math.round((WORK[0]! - WORK[1]!) / ORDER.personHours);
export const CASH = ORDER.placed * ORDER.personHours * ORDER.rate - ORDER.system;
/** Four levels of stock in a shop chain. */
export const LEVELS = { rows: [{ stock: 500, missed: 1500 }, { stock: 800, missed: 600 }, { stock: 1100, missed: 250 }, { stock: 1400, missed: 150 }], hold: 150, contribution: 200 } as const;
export const LEVEL_COSTS = LEVELS.rows.map((l) => levelCost(l, LEVELS.hold, LEVELS.contribution));
export const BEST = bestLevel(LEVELS.rows, LEVELS.hold, LEVELS.contribution);
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A redrawn process frees 4 people. One of them came from an agency at ₹ 25,000 a month, and the contract ends. The other three are own staff at ₹ 30,000 a month, and there is no other work for them yet. How much cash is saved in a month?',
    hints: ['For whom does a payment stop?'],
    working: 'Agency: ₹ 25,000 stop. Own staff: ₹ 90,000 are still paid.',
    explanation: '₹ 25,000. The hours of the other three are free, but their pay goes on.',
    choices: [
      ['₹ 1,15,000', 'Took free hours for cash.', 'Three of the four are still paid.', 'key'],
      ['₹ 90,000', 'Counted those who are still paid.', 'It is the agency payment that stops.'],
      '₹ 25,000',
      ['Nothing', 'Overlooked the agency.', 'Its contract ends, so ₹ 25,000 a month are no longer paid.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A works tells its supplier to hold the stock of valves from now on. Nothing else changes, and the supplier’s money costs as much as that of the works. What happens to the cost of the whole chain?',
    hints: ['Has the stock become smaller?'],
    working: 'Same stock, same cost of money, another link.',
    explanation: 'The cost has only moved. It falls if the supplier can plan better, since it now sees what the works uses, and so holds less.',
    choices: [
      ['It falls by the full cost of holding the valves', 'Looked at one link only.', 'The valves now lie at the supplier, at the same cost.', 'key'],
      'It stays the same, as the cost has only moved',
      ['It doubles, as two firms now hold the stock', 'Counted the stock twice.', 'The works no longer holds any.'],
      ['It falls to nil, as the supplier does not ask for it', 'Took silence for a gift.', 'It will show in the price of the valves sooner or later.'],
    ],
  },
];
const lessonQs = checksOf(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A process runs across departments.** An order goes through sales, store, accounts and transport. Each of them may work well, and yet the order lies still for days between them. Re-engineering, a word made known by Hammer and Champy, asks what the customer needs at the end, and draws the way to it anew.',
      '',
      '**Principles of the new design**',
      '- Organise around **results**, not tasks. One person or team, the **process owner**, answers for the whole way.',
      '- Let those who **use** the result do the work. This takes out the go-between.',
      '- Work on information **where it arises**, and capture it **once**.',
      '- Treat **scattered** resources as if they were in one place.',
      '- **Link** parallel work on the way, and not only at its end.',
      '- Let those who do the work **decide**, and build the control into the process.',
      '',
      'The gain shows in three places: less cost, less time, and fewer mistakes.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'An order for spare parts, redrawn',
    md: [
      'A maker of water filters gets 24,000 orders a year. Today, six steps follow one another: enter (4 hours), check the stock (10), check the credit (14), plan the tour (8), pack (6), and get a second signature (12).',
      '',
      `**Time.** Today: 4 + 10 + 14 + 8 + 6 + 12 = **${TIME[0]} hours**. Redrawn: the signature is dropped, as nobody has ever refused one. Stock, credit and tour are looked at side by side. 4 + 14 + 6 = **${TIME[1]} hours**.`,
      '',
      '**Work.** Today, an order takes 30 minutes of work, and 20% of the orders worked on come back with a mistake, each time anew. 24,000 × 0.5 ÷ 0.80 = 15,000 hours. Redrawn, it takes 15 minutes, and 4% come back: 24,000 × 0.25 ÷ 0.96 = 6,250 hours. So 8,750 hours are free. At 1,750 hours a year, these are **5 people**.',
      '',
      '**Cash.** An hour costs ₹ 300, so a person costs ₹ 5,25,000 a year. The new system costs ₹ 6,00,000 a year. Three of the five take posts that the firm would have had to fill. For two there is no work yet.',
      '- On paper: 5 × ₹ 5,25,000 − ₹ 6,00,000 = ₹ 20,25,000',
      '- In cash: 3 × ₹ 5,25,000 − ₹ 6,00,000 = **₹ 9,75,000**',
      '',
      'The time falls by more than half for the buyer at once. The full saving comes only when the other two have work.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: twoWays(
      ORDER.hours.map((hours, i) => ({ no: i + 1, from: ORDER.hours.slice(0, i).reduce((a, b) => a + b, 0), hours })),
      [[{ no: 1, from: 0, hours: enter }, { no: 2, from: enter, hours: stock }], [{ no: 3, from: enter, hours: credit }, { no: 5, from: enter + credit, hours: packing }], [{ no: 4, from: enter, hours: tour }]],
      TIME,
      ['1 enter, 2 stock, 3 credit,', '4 tour, 5 pack, 6 second signature'],
    ),
    alt: 'Today, six boxes stand in one row and take 54 hours. Redrawn, step 1 is followed by steps 2, 3 and 4 side by side. Step 5 starts when the longest of them, step 3, is done. Step 6 is gone. The end comes after 24 hours.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A supply chain runs across firms:** raw material, supplier, maker, wholesaler, shop, user. **Goods** move towards the user, and some come back. **Information** runs both ways. **Money** moves up the chain.',
      '',
      '**The chain follows the strategy.** Who wins by a low price needs full lorries, few stores and an even pace. Who wins by speed or fashion needs short ways and room for change.',
      '',
      '**Push or pull?** In a **push** system, goods are made and sent on a forecast. In a **pull** system, they move because somebody has bought some. Many chains push up to a point and pull from there: white cloth on stock, colours to order.',
      '',
      '**Swings grow on their way.** A shop orders a little more, the wholesaler adds some for safety, and the maker sees a boom that is none. This is the **bullwhip effect**. Sales figures from the till, shown to all, take it away.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Tools of the chain: what they save, and what they need',
      head: ['Tool', 'What it saves', 'What it needs'],
      rows: [
        ['**Cross-docking**: from lorry to lorry', 'Handling and stock in the hall', 'Lorries on time'],
        ['**Vendor-managed inventory**: the supplier refills', 'Orders, and stock held twice', 'Trust, and a view of the stock'],
        ['**Consolidation**: small loads joined', 'Freight', 'Buyers who can wait a little'],
        ['**Third-party logistics**: an outside firm carries', 'Lorries and halls of its own', 'Own costs that really stop'],
        ['**Joint planning**: one forecast for both', 'Overtime, idle time, leftovers', 'Open figures on both sides'],
        ['**Barcodes and radio labels**', 'Typing and searching', 'Labels on all goods'],
        ['**Late finishing**', 'Stock of the wrong kind', 'A product that can be finished late'],
      ],
    },
  },
  {
    type: 'example',
    title: 'How much stock should the shops hold?',
    md: [
      'A chain of shops sells lunch boxes. To hold one for a year costs ₹ 150. If a buyer finds none and turns away, a contribution of ₹ 200 is lost. The chain has worked out four levels of stock:',
      '',
      ...LEVELS.rows.map((l, i) => `- ${l.stock.toLocaleString('en-IN')} units, ${l.missed.toLocaleString('en-IN')} sales missed: ${(l.stock * 150).toLocaleString('en-IN')} + ${(l.missed * 200).toLocaleString('en-IN')} = ${i === BEST ? '**' : ''}₹ ${LEVEL_COSTS[i]!.toLocaleString('en-IN')}${i === BEST ? '**' : ''}`),
      '',
      'The lowest sum lies at **1,100 units**, and not where sales are never missed. The step from 1,100 to 1,400 costs ₹ 45,000 of holding and saves 100 sales, or ₹ 20,000.',
      '',
      '**A better way than more stock.** With one common stock for all shops, 800 units would miss no more than 250 sales: 1,20,000 + 50,000 = ₹ 1,70,000. This is ₹ 45,000 less. If hurried deliveries to the shops cost ₹ 30,000 a year, ₹ 15,000 are left.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: '**Why look at the whole chain at once?** Because each link sees only its own bill. The transport head likes the cheapest ship, the store likes to be empty, and sales would like to have everything everywhere. Each saving in one place can cost more in the next one. The user pays for all of them together, and buys from the chain that has the lowest sum for the service it gives.',
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Name four principles of a redrawn process.', 'Results before tasks. **One** entry of data. Those who do the work **decide**. Parallel work is **linked** on the way.', 'One person takes a repair from the call to the bill, and may settle claims up to ₹ 20,000.', 'Making each step faster and keeping all steps.'),
  card('c1', 'By which marks do you know a redrawn process?', '**Several jobs in one**, workers who **decide**, steps in their **natural order**, work where it **makes most sense**, quality **built in**, **one contact** for the buyer, and head office and branches **joined**.', 'One person takes a claim from call to payment. Branches decide, and all use one contract of the head office.', 'Taking new computers for a new process.'),
  card('c1', 'What does a process owner do?', 'Answers for the **whole way**, from start to end, across departments.', 'One head is measured by the days from order to delivery, and not by the work of one desk.', 'Leaving the gaps between departments to nobody.'),
  card('c2', 'Three steps run side by side. Which one sets the time?', 'The **longest**.', 'Stock 10 hours, credit 14, tour 8: 14 hours.', 'Adding all three, or shortening a step that is not the longest.'),
  card('c2', 'A share of all cases comes back each time. How often is a case worked on?', '**1 ÷ (1 − share)** times on the average.', '20% come back: 1 ÷ 0.80 = 1.25. So 100 cases cause 125 rounds.', 'Taking 1.20. The second round has faults as well.'),
  card('c3', 'When do free hours save cash?', 'When a **payment stops**, or when the hours do **work that would have to be paid** otherwise.', 'An agency contract ends. A clerk fills a post for which the firm would have hired.', 'Booking all free hours as a saving while the wages go on.'),
  card('c3', 'From how many cases does an automatic process pay?', '**Fixed cost of a year ÷ saving on a case.**', '₹ 7,20,000 ÷ ₹ 90 = 8,000 cases.', 'Forgetting that difficult cases go through the computer and are then done by hand.'),
  card('c4', 'Name the usual links of a supply chain in their order.', '**Raw material, supplier (vendor), manufacturer, distributor, retailer, consumer.**', 'Cotton, spinning mill, shirt maker, wholesaler, shop, wearer.', 'Beginning at the factory gate, or stopping at the shop.'),
  card('c4', 'Which three areas does a firm look at when it plans its supply chain?', '**People** (enough hands, the right skills), **process** (work that is waste), **systems** (do they help or hold back?).', 'A depot has able staff and good vans, but its old program shows stock two days late: systems.', 'Buying a system before asking which steps are needed at all.'),
  card('c4', 'What flows along a supply chain?', '**Goods** to the user and back, **information** both ways, **money** up the chain.', 'Shirts go down, sales figures and payments go up, faulty shirts come back.', 'Seeing goods only.'),
  card('c4', 'Push or pull?', '**Push:** made or sent on a forecast. **Pull:** made or sent because some have been sold.', 'Raincoats sent in May: push. An empty box that calls for a new one: pull.', 'Thinking that pull means no stock at all.'),
  card('c4', 'What is the bullwhip effect?', 'Orders **swing more** and more, the further one goes from the user.', 'Users buy 100 a week. Shops order 80 to 130, and the maker gets orders for 0 to 300.', 'Taking orders for demand. The till shows the demand.'),
  card('c5', 'What does cross-docking save, and what does it need?', 'It saves **handling and stock**. It needs **lorries on time**.', 'Shirts for 60 shops change lorries within three hours.', 'Using it for goods that nobody has ordered yet.'),
  card('c5', 'What is vendor-managed inventory?', 'The **supplier** watches the buyer’s stock and refills it.', 'The maker of screws looks into the bins each morning.', 'Taking it for a mere change of the owner of the stock. The gain is better planning.'),
  card('c5', 'What does late finishing mean?', 'Goods stay **alike** until the wish of the buyer is known.', 'Paint leaves the works white, and the shop mixes the colour.', 'Finishing goods early on a guess, and being left with the wrong ones.'),
  card('c6', 'Which stock is the right one?', 'The one with the lowest sum of **holding cost** and **lost contribution**.', '1,100 units: ₹ 1,65,000 + ₹ 50,000 = ₹ 2,15,000. More or less stock costs more.', 'Aiming at a fill rate of 100% for each product.'),
  card('c6', 'Why can one common stock be smaller?', 'High demand in one shop **meets low** demand in another. If demands swing by themselves, the safety stock grows with the **root** of the number of shops.', '9 shops with 100 each hold 900. One common stock needs 300.', 'Using the rule when all shops are busy on the same day.'),
  card('c7', 'What belongs to the cost of the whole chain?', '**Freight, stores, stock, damage and lost sales** of all links together.', 'A train costs ₹ 5 lakh more than a ship and saves ₹ 8 lakh of interest and damage.', 'Choosing by the freight bill alone.'),
  card('c7', 'How do you test a saving in the chain?', 'Ask whether the cost has **gone away** or only **moved** to another link.', 'A supplier now holds the stock of the works: moved. Both see the sales and hold less: gone.', 'Praising a saving that comes back in the price.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A repair takes four steps: take the call (1 hour), find the part (9 hours), find a fitter (5 hours), repair (3 hours). From now on, part and fitter are looked for at the same time. How long does a repair take from call to end?',
    hints: ['The repair can start when both have been found.'],
    working: '1 + 9 + 3 = 13 hours. Before: 1 + 9 + 5 + 3 = 18.',
    explanation: 'Of the two steps side by side, the longer one counts. The time falls from 18 to 13 hours.',
    choices: [
      ['18 hours', 'Left the steps in a row.', 'Part and fitter are looked for at the same time.', 'key'],
      ['9 hours', 'Took the shorter of the two steps.', 'The repair has to wait for the part as well.'],
      ['11 hours', 'Took the average of the two steps.', 'The longer one counts: 9 hours.'],
      '13 hours',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A shop holds 40 umbrellas on the average and misses 60 sales a year. With 60 umbrellas it would miss 20. To hold an umbrella for a year costs ₹ 90, and a missed sale costs ₹ 50. Should the shop hold more?',
    hints: ['What do 20 umbrellas more cost, and what do they save?'],
    working: '20 × ₹ 90 = ₹ 1,800. 40 × ₹ 50 = ₹ 2,000.',
    explanation: 'Yes. The larger stock costs ₹ 1,800 more and saves ₹ 2,000. The gain of ₹ 200 is small, so the shop should also ask for faster deliveries.',
    choices: [
      ['No, as 20 umbrellas more cost ₹ 1,800', 'Looked at the holding cost only.', 'They save 40 sales at ₹ 50 each.', 'key'],
      'Yes, as it saves ₹ 2,000 for ₹ 1,800',
      ['No, as 20 sales would still be missed', 'Asked for a full shelf at any price.', 'What counts is the lowest sum of both costs.'],
      ['Yes, as it saves ₹ 3,000 for ₹ 1,800', 'Counted all missed sales as saved.', '20 of the 60 would still be missed.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A plan for a redrawn process promises ₹ 40 lakh a year: ₹ 25 lakh for hours of clerks who will stay without other work, and ₹ 15 lakh for overtime that ends. The system costs ₹ 9 lakh a year. What does the firm gain in cash in the first year?',
    hints: ['Which of the two sums is really no longer paid?'],
    working: 'Overtime: ₹ 15 lakh stop. Clerks: still paid. ₹ 15 lakh − ₹ 9 lakh = ₹ 6 lakh.',
    explanation: '₹ 6 lakh. The other ₹ 25 lakh stand for free hours. The plan must say what these clerks will do, or it promises too much.',
    choices: [
      ['₹ 31 lakh', 'Took free hours for cash.', 'The clerks are still paid.', 'key'],
      ['₹ 16 lakh', 'Counted the clerks and not the overtime.', 'It is the overtime that ends.'],
      '₹ 6 lakh',
      ['₹ 15 lakh', 'Left out the system.', 'It costs ₹ 9 lakh a year.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A maker sends 10,000 clocks a year, each worth ₹ 1,800. By sea they take 40 days, by air 4 days. Air freight costs ₹ 30 a clock more. Money costs 10% a year of 360 days. The shops are also empty less often, which brings a contribution of ₹ 1,50,000 a year. Which way is cheaper for the whole chain?',
    hints: ['Interest on 36 days, and the contribution, against the freight.'],
    working: '10,000 × ₹ 1,800 × 36 ÷ 360 × 10% = ₹ 1,80,000. + ₹ 1,50,000 = ₹ 3,30,000. Freight: ₹ 3,00,000.',
    explanation: 'Air is cheaper by ₹ 30,000 a year. Neither the interest nor the sales alone would pay for it. Both together do.',
    choices: [
      ['Sea, by ₹ 1,20,000', 'Left out the sales.', 'Fewer empty shelves bring ₹ 1,50,000.', 'key'],
      ['Sea, by ₹ 1,50,000', 'Left out the interest.', 'Clocks at sea tie up money for 36 days more.'],
      ['Sea, by ₹ 3,00,000', 'Looked at the freight bill only.', 'Interest and sales belong to the chain as well.'],
      'Air, by ₹ 30,000',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A firm gives each of its eight desks a faster computer. An order still passes all eight, is typed anew at three of them, and lies for four days between them. The time falls from 38 to 36 days. Why is there no leap?',
    hints: ['What has changed: the way, or the speed of its steps?'],
    working: 'The steps are faster. The waiting, the eight desks and the three entries are as before.',
    explanation: 'The old way has only been made faster. Most of the time lies between the desks. A new design would join desks, enter the data once, and put one person in charge.',
    choices: [
      ['The computers are still too slow', 'Went on at the wrong place.', 'The order lies between the desks, and no computer changes this.', 'key'],
      ['The clerks have worked too slowly', 'Blamed the people.', 'Most of the time nobody works on the order.'],
      'The way of the order is the same as before',
      ['Eight desks are too few for the work', 'Added to the cause.', 'With each further desk the order waits once more.'],
    ],
  },
];
const handwritten = writtenOf(T, written).map(twoMarks);

const ladder = theoryLadder(T, {
  lesson: 'what does the user wait for?',
  cards: 'processes, chains and stock',
  know: { title: 'Rules, flows and terms', from: ['true-of-the-redrawn-process', 'which-flow-of-the-chain', 'pick-push-or-pull', 'match-terms'] },
  easy: [1],
  guided: { title: 'Time, work and shelf, step by step', from: ['hours-saved-by-steps-side-by-side', 'contribution-lost-at-the-empty-shelf', 'saving-when-fewer-cases-come-back', 'cash-saved-when-people-are-freed', 'fast-or-cheap-transport'] },
  first: { title: 'The redrawn process', from: ['which-principle-of-redesign', 'saving-when-fewer-cases-come-back', 'cash-saved-when-people-are-freed', 'tf-stock-and-lost-sales'], hw: [5] },
  second: { title: 'The chain', from: ['which-tool-of-the-chain', 'has-the-chain-gained', 'number-of-stores-with-the-lowest-total', 'fast-or-cheap-transport', 'tf-stock-and-lost-sales'], hw: [2] },
  hard: [3, 4],
});

const glossary = [
  { term: 'Process', definition: 'A chain of steps, often across departments, that ends with a result for a customer.' },
  { term: 'Re-engineering', definition: 'Drawing a process anew from its purpose, for a leap in cost, time or quality.' },
  { term: 'Process owner', definition: 'The person who answers for a process from its start to its end.' },
  { term: 'Bottleneck', definition: 'The step that limits the output of a whole process.' },
  { term: 'Supply chain', definition: 'All firms and steps from the raw material to the user, and back.' },
  { term: 'Lead time', definition: 'The time from an order to its delivery.' },
  { term: 'Push system', definition: 'Goods are made or sent on a forecast.' },
  { term: 'Pull system', definition: 'Goods are made or sent because some have been sold or used.' },
  { term: 'Bullwhip effect', definition: 'Orders swing more and more, the further one goes from the user.' },
  { term: 'Cross-docking', definition: 'Moving goods from one lorry to the next without storing them.' },
  { term: 'Vendor-managed inventory', definition: 'A stock at the buyer that the supplier watches and refills.' },
  { term: 'Consolidation', definition: 'Joining small loads into one full load.' },
  { term: 'Third-party logistics', definition: 'Transport and storage by an outside firm.' },
  { term: 'Safety stock', definition: 'Goods held against late deliveries and high demand.' },
  { term: 'Fill rate', definition: 'The share of what buyers ask for that can be supplied at once.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M1',
    unitTitle: 'Introduction to strategic cost management',
    title: 'Re-engineering and supply chain management',
    summary:
      'A process drawn anew: its principles, its time and cost before and after, and what the gain is worth in cash. The flows and tools of a supply chain, stock against lost sales, and the cost of the whole chain from maker to user.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
