/**
 * A84 Inventories, Ind AS 2 and AS 2: the topic pack. What is inventory, costs of purchase and conversion, normal capacity, joint
 * products and waste, cost formulas, net realisable value, materials for use, and the differences between the two standards.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A84';

const concepts: Concept[] = [
  { id: 'c1', title: 'What counts as inventory', oneLiner: 'Held for sale, being made for sale, or to be used up in production or service.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Cost of purchase', oneLiner: 'Price less discount, duties not refunded, and the cost of bringing goods in.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Conversion and normal capacity', oneLiner: 'Fixed overheads go in at the normal rate. Idle capacity is an expense.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Joint products, by-products and waste', oneLiner: 'Share joint cost on a fair basis, deduct small by-products, and charge abnormal waste at once.', links: ['c3'] },
  { id: 'c5', title: 'Cost formulas', oneLiner: 'First-in, first-out or weighted average for like goods. Traced cost for goods that are unlike.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Net realisable value', oneLiner: 'Selling price less costs to finish and to sell, compared with cost item by item.', links: ['c7', 'c5'] },
  { id: 'c7', title: 'Materials for use, and firm contracts', oneLiner: 'Look at the finished goods for materials, and at the contract price for goods already promised.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Reversals, and Ind AS 2 against AS 2', oneLiner: 'The core is the same. Ind AS 2 adds reversals, one formula and more disclosure.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Sarayu Ltd makes brass lamps. All costs are for the 8,000 made, except fixed overheads, which are for the year. */
export const LAMPS = { normal: 10_000, made: 8000, materials: 1_600_000, labour: 640_000, variable: 160_000, fixed: 500_000, left: 1000, marked: 100, price: 420, markedPrice: 300, polish: 30, sell: 10 } as const;
const L = LAMPS;
export const unitCost = (L.materials + L.labour + L.variable) / L.made + L.fixed / L.normal;
export const idle = L.fixed - (L.made * L.fixed) / L.normal;
export const markedNrv = L.markedPrice - L.polish - L.sell;
export const good = (L.left - L.marked) * unitCost;
export const marked = L.marked * markedNrv;
export const stock = good + marked;
export const writeDown = L.marked * (unitCost - markedNrv);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppose Sarayu Ltd had made 12,500 lamps in the year, far above its normal 10,000. Materials, labour and variable overheads stay at ₹ 300 a lamp, and fixed production overheads at ₹ 5,00,000. What is the cost of a lamp?',
    hints: ['How much would 12,500 lamps carry at the normal rate?'],
    working: 'Fixed: ₹ 5,00,000 ÷ 12,500 = ₹ 40. Cost: ₹ 300 + ₹ 40 = ₹ 340.',
    explanation: 'At ₹ 50 a lamp, 12,500 lamps would carry ₹ 6,25,000, more than was spent. In a year of very high output the rate is lowered.',
    choices: [
      ['₹ 350', 'Kept the rate for normal capacity.', 'More overhead would be in the lamps than was spent.', 'key'],
      ['₹ 300', 'Left out the fixed overheads.', 'Fixed production overheads are a part of cost.'],
      '₹ 340',
      ['₹ 362.50', 'Used the units made at the low output of the example.', 'The output here is 12,500.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Sarayu Ltd also has brass that cost ₹ 80,000. Its buying price has fallen to ₹ 68,000. The lamps to be made from it will still sell for more than they cost. At what amount is the brass shown?',
    hints: ['Will the company sell the brass, or lamps?'],
    working: 'The lamps will bring back their cost, so the brass stays at ₹ 80,000.',
    explanation: 'Materials held for use are written down only if the finished goods will sell below cost.',
    choices: [
      ['₹ 68,000', 'Took the lower of cost and buying price.', 'The brass will be used and not sold.', 'key'],
      ['₹ 74,000', 'Took the average of the two.', 'Inventory stands at cost or at net realisable value.'],
      ['₹ 12,000', 'Took the fall in price.', 'The question asks for the value of the brass.'],
      '₹ 80,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What inventory is**',
      'Inventory is what a business holds to sell in the ordinary course, what it is making for such sale, and the materials and supplies that it will use up. Land is inventory for a company that deals in land. A van is inventory for the dealer and not for the baker who uses it.',
      '',
      'Companies on the Ind AS road map follow **Ind AS 2**. Other companies follow **AS 2**. The central rule is the same in both: **inventories are shown at the lower of cost and net realisable value**.',
      '',
      '**Costs that go in**',
      '- **Purchase:** price less trade discounts and rebates, duties and taxes that will not be refunded, freight inwards, handling and insurance.',
      '- **Conversion:** direct labour, and a fair share of variable and fixed production overheads.',
      '- **Other costs:** only those that bring the goods to their present place and condition, such as designing a product for one customer.',
      '',
      '**Costs that stay out**',
      '- Abnormal waste of materials, labour or other costs.',
      '- Storage, unless production needs it before a further stage. Cheese has to ripen, so its cellar counts.',
      '- General administration, and all selling costs.',
      '- Interest, in most cases. Only goods that take long to get ready, such as some wines, may take in borrowing costs.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Fixed production overheads: which output bears them?',
      head: ['Output of the year', 'Spread the overhead over', 'Why'],
      rows: [
        ['Close to normal', 'Actual output', 'The difference does not matter'],
        ['Below normal', 'Normal output', 'What is left over is the cost of idle capacity, an expense'],
        ['Far above normal', 'Actual output', 'Stock would otherwise stand above what was spent'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Normal capacity** is the output expected on average over several normal years, with planned stops for repairs allowed for. It is not the most that the plant could make. Variable production overheads always follow the actual use of the plant.',
      '',
      '**Several products from one process**',
      'Costs before the point of separation belong to all the products. They are shared on a rational basis that does not change from year to year, such as sales value. A small by-product, or scrap, is usually valued at net realisable value, and that sum is taken off the cost of the main product.',
      '',
      '**Which units are left?**',
      'Goods that differ from one another, such as paintings, and goods made for one project are valued at their own traced cost. For goods that are alike there are two formulas: **first-in, first-out**, and **weighted average**. Last-in, first-out is not allowed. Standard cost and the retail method may be used if they come close to actual cost.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: lamps in a year of low output',
    md: [
      `Sarayu Ltd normally makes ${n(L.normal)} brass lamps a year. This year it made ${n(L.made)}. Materials cost ${r(L.materials)}, labour ${r(L.labour)}, variable production overheads ${r(L.variable)} and fixed production overheads ${r(L.fixed)}. At the end ${n(L.left)} lamps are unsold. They sell at ${r(L.price)}, but ${L.marked} of them are scratched. These will bring ${r(L.markedPrice)} each after polishing at ${r(L.polish)}. Selling any lamp costs ${r(L.sell)}.`,
      '',
      `- **Cost of a lamp:** (16,00,000 + 6,40,000 + 1,60,000) ÷ 8,000 + 5,00,000 ÷ 10,000 = 300 + 50 = **${r(unitCost)}**.`,
      `- **Good lamps:** net realisable value 420 − 10 = 410, above cost. So 900 × 350 = ${n(good)}.`,
      `- **Scratched lamps:** net realisable value 300 − 30 − 10 = 260, below cost. So 100 × 260 = ${n(marked)}.`,
      `- **Idle capacity:** 5,00,000 − 8,000 × 50 = ${n(idle)}, an expense of the year.`,
    ].join('\n'),
    table: {
      caption: 'Inventory of Sarayu Ltd',
      head: ['Lamps', 'Cost ₹', 'Net realisable value ₹', 'Shown at ₹'],
      rows: [
        ['900 good', n(good), n(900 * (L.price - L.sell)), n(good)],
        ['100 scratched', n(L.marked * unitCost), n(marked), n(marked)],
        ['**Total**', `**${n(L.left * unitCost)}**`, `**${n(900 * 410 + marked)}**`, `**${n(stock)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Net realisable value**',
      'It is the expected selling price, less the costs to finish the goods and the costs needed to sell them. The comparison with cost is made **item by item**. Similar goods of one product line that cannot be tested apart may be grouped. A whole class, such as all finished goods, may not.',
      '',
      'Three special cases:',
      '- **Firm contracts.** Goods held for a contract are tested against the contract price, and goods beyond it against the general selling price. If a contract covers more goods than are in stock and will bring a loss, a provision may be needed for the rest.',
      '- **Materials for use.** They stay at cost as long as the finished goods will bring back their cost. If not, they are written down, and the present buying price is often the best measure.',
      '- **Events after the year-end.** Later prices count as far as they show what the goods were already worth on the last day.',
      '',
      'A write-down is an expense at once. Under Ind AS 2, if value recovers while the goods are still held, the write-down is **reversed**, up to its own amount and never above cost. The reversal lowers the expense for inventories.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why must a loss on one item not be hidden by a gain on another?**',
      `In the example the totals look harmless: cost ${n(L.left * unitCost)} and net realisable value ${n(900 * 410 + marked)}. Yet the scratched lamps have already lost ${r(writeDown)}. That loss has happened. The gain on the good lamps has not, as they are still unsold.`,
      'Netting the two would record a gain before the sale, only to hide a loss. So each item is tested by itself. The same thought explains idle capacity: a lamp is not worth more because the plant stood still for part of the year.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ind AS 2 and AS 2 compared',
      head: ['Point', 'Ind AS 2', 'AS 2'],
      rows: [
        ['Reversal of a write-down', 'Required when value recovers', 'No rule'],
        ['Cost formula', 'The same for goods of the same nature and use', 'The one that gives the fairest approximation to cost'],
        ['Extra price for long credit', 'Interest expense over the period of credit', 'No rule of its own. Interest is usually left out of cost'],
        ['Commodity brokers at fair value less costs to sell', 'Outside the measurement rules', 'Not mentioned'],
        ['Work in progress of service providers', 'Contract costs follow Ind AS 115', 'Outside the standard'],
        ['Fair value', 'Defined, and told apart from net realisable value', 'Not mentioned'],
        ['Spare parts that are fixed assets', 'Settled in Ind AS 16', 'Named as outside the standard, under AS 10'],
        ['Disclosure', 'Also the expense of the year, write-downs, reversals with reasons, and stock pledged', 'Policies with the cost formula, and the amount by class'],
      ],
    },
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Inventory', 'Assets held for sale in the ordinary course, being made for such sale, or to be used up in production or service.', 'Flats for sale, half-made chairs, lubricants.', 'Judging by the kind of thing and not by its purpose.'),
  card('c1', 'How inventory is measured', 'At the lower of cost and net realisable value, under both Ind AS 2 and AS 2.', 'Cost ₹ 350, net realisable value ₹ 260: ₹ 260.', 'Taking the market price at which it could be bought.'),
  card('c2', 'Cost of purchase', 'Price less trade discount, duties not refunded, freight inwards, handling and insurance.', '8,28,000 + 65,000 + 37,000 = ₹ 9,30,000.', 'Adding GST for which credit is allowed.'),
  card('c2', 'Costs kept out of inventory', 'Abnormal waste, storage of finished goods, general administration, selling costs, and usually interest.', 'Rent of the showroom.', 'Leaving out storage that production needs, such as ripening cheese.'),
  card('c2', 'Goods bought on long credit under Ind AS 2', 'The price on normal credit is cost. The excess is interest expense over the period of credit.', '₹ 8,60,000 in a year against ₹ 8,00,000: interest ₹ 60,000.', 'Taking the whole price as cost.'),
  card('c3', 'Normal capacity', 'Output expected on average over several normal years, after planned stops.', '10,000 units, though 16,000 are possible.', 'Using the most that the plant could make.'),
  card('c3', 'Fixed overheads when output is low', 'The rate stays at normal capacity. What is left over is an expense.', '5,00,000 ÷ 10,000 = ₹ 50, though only 8,000 were made.', 'Dividing by the units made.'),
  card('c3', 'Fixed overheads when output is very high', 'Divide by the actual output, so that stock does not stand above cost.', '5,00,000 ÷ 12,500 = ₹ 40.', 'Keeping the normal rate.'),
  card('c4', 'Joint cost', 'Shared on a rational and consistent basis, such as sales value.', '₹ 11,28,000 on sales of ₹ 18,80,000: 60 paise for each rupee.', 'Changing the basis every year.'),
  card('c4', 'Small by-products and scrap', 'Valued at net realisable value. Take this sum off the cost of the main product.', '11,83,000 − 55,000 = ₹ 11,28,000.', 'Showing it as a profit on the by-product.'),
  card('c4', 'Normal and abnormal waste', 'Normal waste raises the cost of good units. Abnormal waste is an expense at once.', '5% expected, 9% lost: 4% is an expense.', 'Spreading the whole cost over what is left.'),
  card('c5', 'Cost formulas allowed for like goods', 'First-in, first-out, or weighted average.', 'Bags of cement, litres of paint.', 'Using last-in, first-out.'),
  card('c5', 'Specific identification', 'Each item carries its own traced cost. It is for goods that cannot replace each other, or are made for one project.', 'A diamond ring, a ship.', 'Using it for thousands of like units.'),
  card('c6', 'Net realisable value', 'Expected selling price − costs to complete − costs to sell.', '300 − 30 − 10 = ₹ 260.', 'Deducting what has already been spent.'),
  card('c6', 'Item by item', 'Cost and net realisable value are compared for each item. A whole class of stock may not be netted.', '3,15,000 + 26,000 = ₹ 3,41,000.', 'Comparing the totals.'),
  card('c7', 'Materials whose price has fallen', 'They stay at cost if the finished goods will sell at or above cost. If not, use replacement cost.', 'Brass at ₹ 80,000 stays, as lamps still pay.', 'Writing them down at every fall in price.'),
  card('c7', 'Goods held for a firm contract', 'Their net realisable value starts from the contract price. The rest is tested against general prices.', '700 at the contract price, 2,100 at the market price.', 'Using one price for all of the stock.'),
  card('c8', 'Reversal of a write-down', 'Under Ind AS 2, up to the sum written down, and never above cost. AS 2 has no rule.', 'Cost 100, was 70, now 120: back to 100.', 'Raising the goods above cost.'),
  card('c8', 'What Ind AS 2 discloses beyond AS 2', 'Inventories charged as expense, write-downs, reversals and their reasons, and stock pledged.', 'Write-down of ₹ 9,000 in the year.', 'Thinking that the two standards ask for the same notes.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A trader buys 500 lamps at ₹ 400 each less a trade discount of 5%. It pays freight of ₹ 6,000 and ₹ 4,000 to advertise the lamps. What is the cost of one lamp in stock?',
    hints: ['Which of the two payments brings the lamps in?'],
    working: '500 × ₹ 400 × 95% = ₹ 1,90,000. With freight: ₹ 1,96,000. ÷ 500 = ₹ 392.',
    explanation: 'Freight inwards is a cost of purchase. Advertising is a cost of selling.',
    choices: [
      ['₹ 400', 'Added the cost of advertising.', 'Selling costs stay out of inventory.', 'key'],
      ['₹ 412', 'Overlooked the trade discount.', 'The lamps cost ₹ 380 each before freight.'],
      '₹ 392',
      ['₹ 380', 'Left out the freight.', 'It brings the lamps to their present place.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A process takes in 5,000 kg at a total cost of ₹ 7,60,000. A loss of 5% is normal. The output is 4,600 kg, and the lost material has no value. What is charged to profit and loss as abnormal loss?',
    hints: ['What is the cost of a kg of normal output?'],
    working: 'Normal output: 4,750 kg. Cost: ₹ 7,60,000 ÷ 4,750 = ₹ 160 a kg. Abnormal loss: 150 kg × ₹ 160 = ₹ 24,000.',
    explanation: 'An abnormal loss is valued like good output, and is charged at once.',
    choices: [
      ['₹ 22,800', 'Valued the lost kg at the cost of a kg of input.', 'Good output bears the normal loss, so a kg costs ₹ 160 and not ₹ 152.', 'key'],
      ['₹ 60,800', 'Charged the normal loss as well, at ₹ 152 a kg.', 'The normal loss of 250 kg is a part of the cost of good output.'],
      ['₹ 40,000', 'Charged the normal loss in place of the abnormal one.', 'The normal loss is 250 kg, and the abnormal one 150 kg.'],
      '₹ 24,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company holds 600 engines that cost ₹ 9,000 each. It has a firm contract to deliver 400 of them at ₹ 8,600 each. The general selling price is ₹ 9,800. Selling costs are ₹ 100 an engine in all cases. At what amount is the stock shown?',
    hints: ['Test the 400 and the 200 one after the other.'],
    working: 'Contract: 400 × (₹ 8,600 − ₹ 100) = ₹ 34,00,000. Rest: net realisable value ₹ 9,700 is above cost, so 200 × ₹ 9,000 = ₹ 18,00,000. Total: ₹ 52,00,000.',
    explanation: 'The good price for the last 200 engines does not make up for the loss on the contract.',
    choices: [
      ['₹ 54,00,000', 'Used the general selling price for all engines.', '400 engines will bring only the contract price.', 'key'],
      '₹ 52,00,000',
      ['₹ 51,00,000', 'Used the contract price for all engines.', '200 engines are not covered by the contract.'],
      ['₹ 52,40,000', 'Left out the selling costs.', 'They come off the contract price.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Goods that cost ₹ 5,00,000 were written down to ₹ 3,80,000 on 31 March 2026. Half of them were sold in May 2026. The other half is still held on 31 March 2027, with a net realisable value of ₹ 2,70,000. The company follows Ind AS. What is the reversal for 2026-27?',
    hints: ['What do the goods still held stand at in the books, and what did they cost?'],
    working: 'Half still held: cost ₹ 2,50,000, in the books ₹ 1,90,000. Lower of cost and net realisable value: ₹ 2,50,000. Reversal: ₹ 60,000.',
    explanation: 'The reversal stops at cost. The write-down on the goods sold has gone into the cost of goods sold.',
    choices: [
      ['₹ 80,000', 'Went up to net realisable value.', 'The goods may not stand above their cost of ₹ 2,50,000.', 'key'],
      ['₹ 1,20,000', 'Reversed the write-down on the goods sold as well.', 'They are no longer held.'],
      '₹ 60,000',
      ['₹ 20,000', 'Took the excess of net realisable value over cost.', 'That part is never recorded before the sale.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A plant with a normal output of 20,000 units made 15,000 units and sold 12,000. Fixed production overheads were ₹ 9,00,000. There was no opening stock. How much of these overheads is charged to profit and loss in the year in all?',
    hints: ['How much stays in the 3,000 units that are unsold?'],
    working: 'Rate: ₹ 9,00,000 ÷ 20,000 = ₹ 45. In closing stock: 3,000 × ₹ 45 = ₹ 1,35,000. Charged: ₹ 9,00,000 − ₹ 1,35,000 = ₹ 7,65,000.',
    explanation: 'It is made up of ₹ 5,40,000 in the cost of goods sold and ₹ 2,25,000 for idle capacity.',
    choices: [
      ['₹ 7,20,000', 'Spread the overheads over the 15,000 units made.', 'Then the stock would carry ₹ 60 a unit in place of ₹ 45.', 'key'],
      ['₹ 5,40,000', 'Took the overheads in goods sold only.', 'The cost of idle capacity is an expense of the year as well.'],
      '₹ 7,65,000',
      ['₹ 2,25,000', 'Took the cost of idle capacity only.', 'Goods sold carry overheads into profit and loss too.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what stock is worth'),
  cardsLevel(T, 2, 'Cards: cost, capacity and value'),
  questionLevel(T, 3, 'recognition', 'Know the terms and costs', 10, 0.8, { templateIds: ['A84.is-it-inventory', 'A84.match-terms', 'A84.which-kind-of-cost', 'A84.tf-inventories'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A84.cost-of-purchase', 'A84.closing-stock-first-in-first-out', 'A84.net-realisable-value-of-unfinished-goods'] }),
  questionLevel(T, 5, 'guided', 'Overheads and values, step by step', 8, 0.7, { templateIds: ['A84.overhead-in-each-unit', 'A84.stock-in-a-year-of-low-output', 'A84.item-by-item'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Cost of stock', 10, 0.7, { templateIds: ['A84.goods-bought-on-long-credit', 'A84.overhead-of-idle-capacity', 'A84.stock-after-abnormal-waste', 'A84.closing-stock-moving-average', 'A84.true-cost-formulas'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Value, and the two standards', 10, 0.7, { templateIds: ['A84.item-by-item', 'A84.true-value-of-stock', 'A84.compared-with-as-2'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Inventory', definition: 'Goods held for sale, goods being made for sale, and materials and supplies to be used up.' },
  { term: 'Net realisable value', definition: 'What goods will bring in normal trade, after the costs still needed to finish them and to sell them.' },
  { term: 'Costs of conversion', definition: 'Labour and production overheads that turn materials into finished goods.' },
  { term: 'Normal capacity', definition: 'Output expected on average over several years under normal conditions, planned maintenance allowed for.' },
  { term: 'Idle capacity', definition: 'The part of normal capacity that was not used. Its overheads are an expense of the period.' },
  { term: 'Abnormal waste', definition: 'Loss beyond what the process normally brings. It is charged at once.' },
  { term: 'By-product', definition: 'A product of small value that comes out of a process along with the main product.' },
  { term: 'Joint cost', definition: 'Cost of a process before its products can be told apart.' },
  { term: 'Specific identification', definition: 'Giving each item its own traced cost.' },
  { term: 'First-in, first-out (FIFO)', definition: 'A formula that takes the oldest units to be sold first, so that the latest ones are left.' },
  { term: 'Weighted average', definition: 'A formula that gives all like units the average cost, weighted by the number bought at each price.' },
  { term: 'Replacement cost', definition: 'What it would cost to buy the same material today.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M5',
    unitTitle: 'Accounting standards',
    title: 'Inventories: Ind AS 2 and AS 2',
    summary:
      'What counts as inventory, and which costs belong to it. Fixed overheads at normal capacity, joint products and waste, and the cost formulas. Net realisable value item by item, materials held for use and firm contracts. Where Ind AS 2 and AS 2 differ.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
