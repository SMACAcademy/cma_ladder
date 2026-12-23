/**
 * C07 Material: buying, stock levels and order size: the topic pack. The papers of buying, stores and stock
 * records, stock levels, the economic order quantity with and without a quantity discount, selective control,
 * just-in-time buying and stock turnover.
 */
import { eoq, planCost, stockLevels } from '@/engine/costing/material';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C07';

const concepts: Concept[] = [
  { id: 'c1', title: 'Buying: steps and papers', oneLiner: 'A need is written down, approved, ordered, received and checked, and each step leaves a paper that the next one relies on.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Stores and stock records', oneLiner: 'Goods are coded and kept under one roof or several, and a running record is tested by counting.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Stock levels', oneLiner: 'Reorder, minimum, maximum and danger levels come from how fast material is used and how long a delivery takes.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Economic order quantity', oneLiner: 'The lot at which a year’s ordering cost and carrying cost together are lowest.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Quantity discounts', oneLiner: 'When the price falls with the lot, compare the whole yearly cost: purchase, ordering and carrying.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'ABC, VED and FSN analysis', oneLiner: 'Thousands of items cannot all get the same care, so they are ranked by value, by need or by movement.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Just-in-time and stock turnover', oneLiner: 'Goods that arrive when they are needed hardly lie in store, and the turnover ratio shows how fast stock moves.', links: ['c6', 'c5'] },
];

// ---------------------------------------------------------------- worked example

/** A cycle maker's bearings: 12,000 a year at ₹ 50, orders at ₹ 90, carrying cost 12%. */
export const BUY = { demand: 12_000, price: 50, perOrder: 90, rate: 12, offerLot: 2000, offerPct: 2 } as const;
export const LOT = eoq(BUY.demand, BUY.perOrder, (BUY.price * BUY.rate) / 100);
export const AT_EOQ = planCost({ demand: BUY.demand, lot: LOT, perOrder: BUY.perOrder, price: BUY.price, carryPct: BUY.rate });
export const AT_OFFER = planCost({ demand: BUY.demand, lot: BUY.offerLot, perOrder: BUY.perOrder, price: (BUY.price * (100 - BUY.offerPct)) / 100, carryPct: BUY.rate });
export const USAGE = { min: 20, normal: 40, max: 60 } as const;
export const LEAD = { min: 4, normal: 6, max: 8 } as const;
export const LEVELS = stockLevels(USAGE, LEAD, LOT);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => r(x).replace('₹ ', '');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: `For the bearings above, suppose the supplier could take up to 10 days at worst instead of ${LEAD.max}. Usage stays as it is. What would the reorder level be?`,
    hints: ['The reorder level covers the fastest use for the longest wait.'],
    working: `${USAGE.max} × 10 = ${n(600)} bearings.`,
    explanation: 'It would rise from 480 to 600 bearings, because the stock has to last through a longer wait.',
    choices: [
      ['400 bearings', 'Used normal usage.', 'The reorder level has to cover the fastest use, 60 a day.', 'key'],
      '600 bearings',
      ['480 bearings', 'Thought that lead time does not matter.', 'A longer wait calls for more stock at the moment of ordering.'],
      ['1,200 bearings', 'Added the order quantity.', 'The lot ordered comes in later and belongs to the maximum level.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A supplier offers 2% off for lots five times as big as the economic lot. Which costs should be compared before the offer is accepted?',
    hints: ['Which costs change when the lot grows and the price falls?'],
    working: 'The price changes, so purchase cost changes. Fewer orders change ordering cost. More stock changes carrying cost.',
    explanation: 'All three change: purchase, ordering and carrying cost. The offer is good only if their total falls.',
    choices: [
      ['Ordering and carrying cost only', 'Used the comparison that fits a fixed price.', 'With a discount the purchase cost is no longer the same in both plans.', 'key'],
      ['Purchase cost only', 'Looked at the price alone.', 'Bigger lots also mean fewer orders and more stock to carry.'],
      'Purchase, ordering and carrying cost',
      ['Purchase and ordering cost only', 'Left out the cost of holding more stock.', 'Carrying cost is the price paid for the bigger lot.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Too much or too little**',
      'Aravalli Cycles fits two ball bearings into every wheel. If bearings run out, the whole line stops. If a year’s supply is bought at once, money, space and care are tied up in boxes that nobody needs yet. Material control looks for the middle: **the right goods, in the right quantity and quality, at the right time, from the right source, at the right price**. It works at three points: when goods are **bought**, while they are **stored**, and when they are **issued**.',
      '',
      '**One office and one store, or many?**',
      '**Central buying** joins small needs into large orders, so it wins discounts and keeps one set of rules. **Buying by each department** is quicker for special local needs but may pay more and do the same work twice. In the same way, a central store is easier to guard, while stores in each department save carrying about. Many firms keep a central store with **sub-stores** on the **imprest system**: each has a fixed stock and, at the end of each period, draws just what brings it back to that figure.',
      '',
      '**Codes.** Every item gets a code, so that nobody has to write “mild steel sheet, 2 mm”. A code may be **alphabetical** (letters only: GIP for galvanised iron pipe), **numerical** (410 for copper wire, 411 for thin copper wire), **decimal** (5.20 for aluminium sheet, 5.21 for thin sheet), a **block** code (1 to 499 for raw material, 500 to 799 for spares) or a **combination** of letters and digits (SS01 for a stainless steel bar). The last kind is the most used.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The papers that follow a purchase',
      head: ['Paper', 'Who writes it, and to whom', 'What it does'],
      rows: [
        ['Bill of material', 'Design office, for the store and the cost office', 'Lists every part and quantity one product or job needs'],
        ['Purchase requisition', 'Storekeeper (regular items) or a department (special items), to the buyers', 'Asks for goods to be bought'],
        ['Purchase order', 'Buyers, to the chosen supplier', 'Fixes quantity, price, place, date and terms, and commits the firm'],
        ['Goods received note', 'Receiving section, for stores, inspection and accounts', 'Shows what came and what was accepted; the bill is checked against it'],
        ['Material requisition', 'Foreman, to the storekeeper', 'Allows an issue and shows which job to charge'],
        ['Material transfer note', 'One job or department, to another', 'Moves the charge when goods pass straight across'],
        ['Material return note', 'Store, to the supplier', 'Takes goods already entered off the stock record. Many firms also use the name when a job sends unused material back to the store'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why count the goods when the record is always up to date?**',
      'Under **perpetual inventory** each receipt and issue is entered at once, so the balance is always known. The store keeps the **bin card**, in quantities. The cost office keeps the **stores ledger**, in quantities and money. But a record shows only what was written down. Goods can be stolen, spilled or issued without a paper.',
      'So a few items are counted each day all through the year. This is **continuous stocktaking**: work goes on, nobody knows which item comes next, and a gap is found while it is fresh. **Periodic stocktaking** counts everything at one time, often at the year end, and the store may have to stop work for it.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: `Stock levels, for bearings used at ${USAGE.min} to ${USAGE.max} a day (normally ${USAGE.normal}) and delivered in ${LEAD.min} to ${LEAD.max} days (normally ${LEAD.normal})`,
    steps: [
      { title: 'Reorder level', md: `Maximum usage × maximum lead time. Place the order when stock falls to this figure: ${USAGE.max} × ${LEAD.max} = **${n(LEVELS.reorder)}**. Lead time is the wait between ordering and getting the goods. If the minimum level is known, minimum level + normal usage × normal lead time gives the same figure.` },
      { title: 'Minimum level', md: `Reorder level − (normal usage × normal lead time): ${n(LEVELS.reorder)} − ${USAGE.normal} × ${LEAD.normal} = **${n(LEVELS.minimum)}**. It is what is left on an ordinary day of delivery: the cushion.` },
      { title: 'Maximum level', md: `Reorder level + reorder quantity − (minimum usage × minimum lead time). With lots of ${n(LOT)}: ${n(LEVELS.reorder)} + ${n(LOT)} − ${USAGE.min} × ${LEAD.min} = **${n(LEVELS.maximum)}**. Stock is highest when little was used and the goods came early.` },
      { title: 'Average level', md: `(Minimum level + maximum level) ÷ 2 = (${n(LEVELS.minimum)} + ${n(LEVELS.maximum)}) ÷ 2 = **${n(LEVELS.average)}**. Some use minimum level + half the reorder quantity instead, which gives a different figure. Follow the question; if it is silent, state the one you use.` },
      { title: 'Danger level', md: `Normal usage × lead time for an emergency purchase. If a rush order takes 2 days: ${USAGE.normal} × 2 = **${n(USAGE.normal * 2)}**. Take the longest such time if a range is given. Ordinary issues stop here, and goods are bought in a hurry. It usually lies below the minimum level.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: how many bearings at a time, and is a discount worth it?',
    md: [
      `Aravalli Cycles uses ${n(BUY.demand)} bearings a year at ${r(BUY.price)} each. An order costs ${r(BUY.perOrder)}. Carrying stock costs ${BUY.rate}% of its value a year, so ${r(6)} for one bearing.`,
      '',
      `Small lots mean many orders; large lots mean much stock. The two costs balance at the **economic order quantity**: √(2 × yearly demand × cost per order ÷ yearly cost of carrying one unit) = √(2 × ${n(BUY.demand)} × ${BUY.perOrder} ÷ 6) = √${n(LOT * LOT)} = **${n(LOT)} bearings**. Ordering and carrying then cost ${r(AT_EOQ.ordering)} each. They are equal, as they always are at this point.`,
      '',
      `Now the supplier offers ${BUY.offerPct}% off if each order is for ${n(BUY.offerLot)} bearings. The price changes, so the simple formula no longer decides. Compare the whole cost of a year, with carrying cost on the price really paid.`,
      '',
      `The offer saves ${r(AT_EOQ.total - AT_OFFER.total)} a year, so on cost it should be **accepted**. Before saying yes, ask also whether there is room for the goods, whether they keep, and whether the money is free.`,
    ].join('\n'),
    table: {
      head: ['Cost of a year', `Lots of ${n(LOT)}`, `Lots of ${n(BUY.offerLot)}`],
      rows: [
        ['Purchase', r(AT_EOQ.purchase), r(AT_OFFER.purchase)],
        ['Ordering', `${AT_EOQ.orders} × ${r(BUY.perOrder)} = ${r(AT_EOQ.ordering)}`, `${AT_OFFER.orders} × ${r(BUY.perOrder)} = ${r(AT_OFFER.ordering)}`],
        ['Carrying', `${n(LOT / 2)} × ${r(50)} × 12% = ${r(AT_EOQ.carrying)}`, `${n(BUY.offerLot / 2)} × ${r(49)} × 12% = ${r(AT_OFFER.carrying)}`],
        ['Total', r(AT_EOQ.total), r(AT_OFFER.total)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is half a lot the average stock?**',
      'A lot of 600 arrives just as the last one ends. It is used evenly down to nothing, and then the next one comes. On the first day 600 are in store, on the last day hardly any, and on an average day 300. So carrying cost is worked on **half** the lot. This is also where the 2 in the formula comes from.',
      '',
      'The formula rests on some simple ideas: demand and price are known and steady, each order costs the same whatever its size, and a lot arrives at once. Real life differs, but the total cost changes little near the best point, so a rounded lot is safe.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Care where it counts',
      head: ['Analysis', 'Ranks items by', 'Groups', 'What follows'],
      rows: [
        ['ABC', 'Yearly use × price', 'A: few items, most of the value. B: between. C: many items, little value', 'A: small, frequent orders and close checks. C: bulk buying and simple rules'],
        ['VED', 'Harm if it is missing', 'Vital, essential, desirable', 'A vital item is always in stock, even if it is cheap'],
        ['FSN', 'How often it moves', 'Fast, slow, non-moving', 'Fast items near the counter; non-moving items sold or put to other use'],
        ['HML', 'Price of one unit', 'High, medium, low', 'Decides who may sign for an issue and what is locked away'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Just-in-time**',
      'Under **just-in-time** (JIT) goods arrive when the line needs them, in small lots, many times over. Little money or space is tied up, and little goes out of date. The price is dependence: with no cushion, one late or faulty delivery stops the work. So JIT needs few, trusted suppliers, steady demand and quality checked at the source.',
      '',
      '**Stock turnover**',
      `Stock turnover ratio = material used in the period ÷ average stock of the period. Material used is opening stock + purchases − closing stock. If ${r(300000)} of material is used and the average stock is ${r(50000)}, stock turns over 6 times, or once in 60 days of a 360-day year. A high ratio means goods move fast on little money, though a very high one may warn of shortages. A low ratio points to slow, idle or outdated stock.`,
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Purchase requisition or material requisition?', 'A purchase requisition asks the buyers to obtain goods. A material requisition asks the storekeeper to issue goods that are already in store.', 'Stock at the reorder level: purchase requisition. Wire wanted for Job 214: material requisition.', 'Using one name for both.'),
  card('c1', 'Which papers are compared before a supplier is paid?', 'The invoice, the purchase order and the goods received note.', 'Ordered 500, received and accepted 480: pay for 480.', 'Paying on the invoice and the order alone.'),
  card('c1', 'Bill of material', 'A full list of the parts and quantities one product or job needs, drawn up before work starts. It can replace many separate requisitions.', 'One garden gate: 6 bars, 2 hinges, 1 latch, 12 bolts.', 'Mixing it up with a supplier’s bill.'),
  card('c1', 'Central buying: for and against', 'For: quantity discounts, one set of rules, skilled buyers. Against: slower, and less able to meet special local needs.', 'Five plants that each need 200 kg together order 1,000 kg.', 'Thinking that one of the two ways is always best.'),
  card('c2', 'Bin card and stores ledger', 'Bin card: kept in the store, quantities only. Stores ledger: kept by the cost office, quantities and values.', 'The two are compared from time to time, and any difference is looked into.', 'Saying that the storekeeper keeps the stores ledger.'),
  card('c2', 'Perpetual inventory and continuous stocktaking', 'Perpetual inventory is a record written up after every receipt and issue. Continuous stocktaking is the counting of a few items each day to test that record.', 'Record: 240 kg. Count: 236 kg. The 4 kg are looked into at once.', 'Treating the record itself as proof that the goods are there.'),
  card('c2', 'Imprest system for a sub-store', 'A fixed stock is set for each item. At the end of each period the sub-store draws just enough to return to it.', 'Fixed stock 900, left 550: draw 350.', 'Drawing the same quantity each time.'),
  card('c2', 'Five kinds of code for stores', 'Alphabetical (letters), numerical (whole numbers), decimal (sub-groups after the point), block (a range of numbers for each class) and combination (letters and digits).', 'SS01 for a stainless steel bar is a combination code.', 'Calling 5.21 a block code. A block code keeps a whole range for one class.'),
  card('c3', 'Reorder level', 'Maximum usage × maximum lead time.', '60 a day × 8 days = 480.', 'Using normal figures, which do not cover a bad week.'),
  card('c3', 'Minimum stock level', 'Reorder level − (normal usage × normal lead time).', '480 − 40 × 6 = 240.', 'Using the maximum lead time again.'),
  card('c3', 'Maximum stock level', 'Reorder level + reorder quantity − (minimum usage × minimum lead time).', '480 + 600 − 20 × 4 = 1,000.', 'Taking off normal usage. Stock is highest when usage is lowest.'),
  card('c3', 'Danger level', 'Normal usage × lead time for an emergency purchase. Ordinary issues stop, and goods are bought in a hurry.', '40 a day × 2 days = 80.', 'Placing the first order only now. That is done at the reorder level.'),
  card('c4', 'Economic order quantity', '√(2 × yearly demand × cost per order ÷ yearly cost of carrying one unit).', '√(2 × 12,000 × 90 ÷ 6) = 600.', 'Using a monthly demand with a yearly carrying cost.'),
  card('c4', 'Ordering cost or carrying cost?', 'Ordering cost comes with each order: buying staff, transport of a lot, inspection. Carrying cost comes with holding stock: interest, storage, insurance, spoiling.', 'Lots twice as big: half the ordering cost, twice the carrying cost.', 'Calling interest on stock an ordering cost.'),
  card('c4', 'What happens to the economic order quantity when demand becomes four times as large?', 'It doubles, because it moves with the square root of demand.', '600 becomes 1,200.', 'Making the lot four times as large.'),
  card('c5', 'Testing a quantity discount', 'Compare purchase + ordering + carrying cost for a year at the economic lot and at the lot with the discount. Take carrying cost on the net price and half the lot.', `${r(603600)} against ${r(594420)}: accept.`, 'Leaving the purchase cost out of the comparison.'),
  card('c6', 'ABC analysis', 'Ranks items by yearly use × price. A: few items with most of the value, close control. C: many items with little value, simple control.', 'Two items out of forty may take half the money spent.', 'Ranking by unit price alone, which is HML analysis.'),
  card('c6', 'VED and FSN analysis', 'VED ranks by the harm done when an item is missing: vital, essential, desirable. FSN ranks by movement: fast, slow, non-moving.', 'A cheap fuse can be class C and still vital.', 'Expecting ABC analysis to show which items must never run out.'),
  card('c7', 'What does just-in-time buying need?', 'Few, reliable suppliers, small and frequent deliveries, steady demand, and quality checked at the source.', 'Seats reach a car plant an hour before they are fitted.', 'Counting the lower stock but not the risk of a stopped line.'),
  card('c7', 'Stock turnover ratio', 'Material used ÷ average stock, where material used = opening stock + purchases − closing stock.', `${r(300000)} ÷ ${r(50000)} = 6 times.`, 'Dividing purchases by the closing stock.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A supplier bills 1,000 valves. The purchase order was for 1,000. The goods received note shows 1,000 received, 60 rejected by inspection. For how many valves should the bill be passed now?',
    hints: ['Which paper shows what the firm agreed to keep?'],
    working: '1,000 received − 60 rejected = 940 accepted.',
    explanation: '940. The firm pays for what it ordered, received and accepted.',
    choices: [
      ['1,000 valves', 'Compared the bill with the order alone.', 'The received note shows that 60 were not accepted.', 'key'],
      '940 valves',
      ['60 valves', 'Took the rejected quantity.', 'Rejected goods go back and are not paid for.'],
      ['None until the 60 are replaced', 'Held back payment for good units.', 'The 940 accepted valves are owed for.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The bin card of an item shows 420 kg and so does the stores ledger. A count finds 395 kg. What does this tell the firm?',
    hints: ['What can a record not show?'],
    working: 'Both records agree, so the entries match. The goods do not: 25 kg are missing or were issued without a paper.',
    explanation: 'The records agree with each other but not with the goods. The 25 kg have to be traced: a loss, a theft or an issue that was never entered.',
    choices: [
      ['The records agree, so the count must be wrong', 'Trusted the records over the goods.', 'Two records that agree can both miss an unrecorded loss or issue.', 'key'],
      ['The bin card was not written up, but the ledger was', 'Blamed one of two records that agree.', 'Both show 420 kg, so neither differs from the other.'],
      ['A new order for 25 kg should be placed', 'Repaired the stock and left the cause alone.', 'Orders are placed at the reorder level. The cause of the gap has to be found first.'],
      '25 kg left the store without being recorded',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A firm’s reorder level is 900 units and its minimum level 400 units. It now moves to a supplier whose longest delivery time is shorter, while the normal delivery time stays the same. Usage does not change. What happens to the two levels?',
    hints: ['Which formula uses the maximum lead time?', 'What is taken off the reorder level to reach the minimum level?'],
    working: 'Reorder level = maximum usage × maximum lead time, so it falls. The normal wait uses the same quantity as before, so the minimum level falls by the same number of units.',
    explanation: 'Both fall by the same number of units. A more reliable supplier lets the firm hold a smaller cushion.',
    choices: [
      ['The reorder level falls; the minimum level stays', 'Forgot that the minimum level is worked from the reorder level.', 'The same normal usage is taken off a smaller reorder level.', 'key'],
      ['Both levels rise', 'Moved the levels the wrong way.', 'A shorter worst wait needs less stock at the moment of ordering.'],
      'Both levels fall by the same number of units',
      ['The minimum level falls; the reorder level stays', 'Kept the reorder level fixed.', 'The reorder level uses the longest lead time, which has become shorter.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm buys in lots a little larger than the economic order quantity, because the supplier packs in full cartons. What happens to its yearly costs?',
    conventions: ['The price does not change.'],
    hints: ['Which cost falls with bigger lots, and which rises?'],
    working: 'Bigger lots: fewer orders, more stock. Near the best point, the fall in one cost almost makes up for the rise in the other.',
    explanation: 'Ordering cost falls, carrying cost rises a little more, and the total goes up only slightly.',
    choices: [
      'Carrying cost rises, ordering cost falls, and the total rises slightly',
      ['Ordering cost rises, carrying cost falls, and the total rises slightly', 'Exchanged the two costs.', 'Bigger lots mean fewer orders and more stock.', 'key'],
      ['Both costs fall, so the total falls', 'Looked only at the number of orders.', 'More stock is held, so carrying cost rises.'],
      ['Both costs stay as they were near the economic lot', 'Took a small change in the total for no change in its parts.', 'Each cost moves; it is their sum that hardly moves.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A gasket costs ₹ 15, and a plant uses eight of them a year. If one fails and there is no spare, the plant stands still for two days. How should it be controlled?',
    hints: ['Rank it by value first, and then by need.'],
    working: 'Value used: ₹ 120 a year, so class C. Need: production stops at once, so vital.',
    explanation: 'It is class C by value but vital by need, so a safe stock should always be held. This costs almost nothing.',
    choices: [
      ['Order it only when one fails, as it is class C', 'Let the low value decide alone.', 'ABC analysis says nothing about the harm done when an item is missing.', 'key'],
      ['Count it daily and order one at a time, as in class A', 'Gave it the control of a high-value item.', 'With ₹ 120 a year at stake, such effort costs more than the gaskets.'],
      ['Sell it off, as it is non-moving', 'Took small use for no use.', 'It is used eight times a year and stops the plant when it is missing.'],
      'Always keep spares, as it is vital though class C',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Two stores each used material worth ₹ 6,00,000 this year. Store P held an average stock of ₹ 60,000, and Store Q ₹ 2,00,000. What do the turnover ratios show?',
    hints: ['Work out both ratios, then ask what a low one may mean.'],
    working: 'P: 6,00,000 ÷ 60,000 = 10 times. Q: 6,00,000 ÷ 2,00,000 = 3 times.',
    explanation: 'P turns its stock over 10 times and Q only 3 times. Q ties up more money for the same work and may be holding slow or outdated goods.',
    choices: [
      ['Q is better supplied: 3 times against 10', 'Read a low ratio as a strength.', 'The same material was used in both. Q just keeps more of it lying idle.', 'key'],
      'Q ties up more money for the same work: 3 times against 10',
      ['Both are equal, as they used the same amount', 'Looked at the material used alone.', 'The ratio compares use with the stock held.'],
      ['P is overstocked: 10 times against 3', 'Read a high ratio as too much stock.', 'A high ratio means little stock for the amount used.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: neither too much nor too little'),
  cardsLevel(T, 2, 'Cards: papers, levels and lots'),
  questionLevel(T, 3, 'recognition', 'Know the papers and terms', 10, 0.8, {
    templateIds: ['C07.which-document', 'C07.true-buying', 'C07.which-code', 'C07.which-analysis', 'C07.true-jit-and-turnover', 'C07.tf-order-size'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['C07.refill-of-sub-store', 'C07.reorder-level', 'C07.danger-level', 'C07.economic-order-quantity', 'C07.days-between-orders', 'C07.stock-turnover'],
  }),
  questionLevel(T, 5, 'guided', 'Stock levels, step by step', 8, 0.7, {
    templateIds: ['C07.minimum-level', 'C07.usage-from-levels', 'C07.true-stock-levels', 'C07.maximum-level', 'C07.average-stock-level'],
    handwrittenIds: hwIds(T, 3),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Order size and its cost', 10, 0.7, {
    templateIds: ['C07.eoq-from-price-and-rate', 'C07.ordering-and-carrying-cost', 'C07.what-moves-the-eoq', 'C07.carrying-cost-of-a-big-lot'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Stores, records and selective control', 10, 0.7, {
    templateIds: ['C07.match-documents', 'C07.true-stores-records', 'C07.true-selective-control', 'C07.tf-control', 'C07.share-of-class-a', 'C07.days-of-stock-held'],
    handwrittenIds: hwIds(T, 2, 5, 6),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Bill of material', definition: 'A list of every part and quantity needed for one product or job.' },
  { term: 'Purchase requisition', definition: 'A request inside the firm that asks the buyers to obtain goods.' },
  { term: 'Purchase order', definition: 'A written order to a supplier that commits the firm to its terms.' },
  { term: 'Goods received note', definition: 'A record of the goods that came in and the quantity accepted after inspection.' },
  { term: 'Material requisition', definition: 'A signed request to the storekeeper to issue goods to a job or department.' },
  { term: 'Bin card', definition: 'The store’s own record of the quantity of one item received, issued and in hand.' },
  { term: 'Stores ledger', definition: 'The cost office’s record of the quantity and value of each item of stock.' },
  { term: 'Perpetual inventory', definition: 'A system in which the stock record is written up after every receipt and issue.' },
  { term: 'Continuous stocktaking', definition: 'Counting a few items at a time throughout the year to test the stock records.' },
  { term: 'Imprest system of stores', definition: 'A sub-store with a fixed stock that is brought back to that figure at the end of each period.' },
  { term: 'Lead time', definition: 'The time between placing an order and receiving the goods.' },
  { term: 'Reorder level', definition: 'The stock at which a new order is placed.' },
  { term: 'Ordering cost', definition: 'Cost that comes with each order, such as buying staff, transport of the lot and inspection.' },
  { term: 'Carrying cost', definition: 'Cost of holding stock, such as interest, storage, insurance and spoiling.' },
  { term: 'Economic order quantity', definition: 'The lot size at which ordering and carrying cost together are lowest for the year.' },
  { term: 'ABC analysis', definition: 'Ranking items by the value used in a year, to give most care to the few that matter most.' },
  { term: 'Just-in-time', definition: 'Having goods delivered at the moment they are needed, so that hardly any stock is held.' },
  { term: 'Stock turnover ratio', definition: 'Material used in a period divided by the average stock of the period.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M2',
    unitTitle: 'Cost ascertainment: elements of cost',
    title: 'Material: buying, stock levels and order size',
    summary:
      'How material is bought and which paper records each step; central and separate buying and stores, codes, bin cards, perpetual records and stocktaking; reorder, minimum, maximum, average and danger levels; the economic order quantity and quantity discounts; ABC, VED, FSN and HML analysis; just-in-time buying and stock turnover.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
