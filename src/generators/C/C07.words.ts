/**
 * C07 word templates: buying and its papers (c1), stores, codes and stock records (c2), stock levels (c3),
 * selective control (c6) and just-in-time buying (c7). Every question comes from a bank of our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const whichPaper = classifyTemplate({
  id: 'C07.which-document',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    bill: { label: 'Bill of material', means: 'A bill of material lists every part and quantity one job or product needs.' },
    request: { label: 'Purchase requisition', means: 'A purchase requisition asks the buying department to obtain something.' },
    order: { label: 'Purchase order', means: 'A purchase order goes to the supplier and binds the firm to accept the goods on its terms.' },
    received: { label: 'Goods received note', means: 'A goods received note records what came in and what passed inspection.' },
    issue: { label: 'Material requisition', means: 'A material requisition tells the storekeeper to issue goods to a job or department.' },
    transfer: { label: 'Material transfer note', means: 'A material transfer note records material passing straight from one job or department to another.' },
    back: { label: 'Material return note', means: 'A material return note records goods that go back after they were entered in stock.' },
  },
  ask: 'Which document is used?',
  hints: ['Who writes to whom, and is it about buying, receiving or using?'],
  items: [
    item('The design office lists each part, with its size and quantity, for a batch of forty garden gates.', 'bill', 'issue', 'It covers everything one order will need, before any material is drawn.'),
    item('A planner needs one list from which all the material for a new pump can be estimated and drawn.', 'bill', 'issue', 'The complete list of parts for a product is its bill of material.'),
    item('Stock of a bearing has touched its reorder level, and the storekeeper asks for more to be bought.', 'request', 'order', 'It is a request inside the firm. Nothing has yet been agreed with a supplier.'),
    item('A department head asks the buyers to obtain a special alloy that the store does not keep.', 'request', 'issue', 'The material has to be bought, so the request goes to the buying department.'),
    item('The buyer writes to the chosen supplier, fixing quantity, price, place and date of delivery.', 'order', 'request', 'It goes outside the firm and commits it to take the goods on these terms.'),
    item('Six quotations are compared, and the firm now commits itself to one of them in writing.', 'order', 'request', 'The commitment to a supplier is made by the purchase order.'),
    item('A lorry is unloaded, the boxes are counted, and four damaged ones are noted as rejected.', 'received', 'order', 'It records the quantity that came and the quantity accepted.'),
    item('Before paying a bill, the accounts department checks that the goods really arrived in good order.', 'received', 'order', 'The order shows what was asked for. Only this note shows what came.'),
    item('A foreman asks the storekeeper for 60 kg of wire for Job 214.', 'issue', 'request', 'The goods are in the store already, so this authorises an issue, not a purchase.'),
    item('The cost office needs the paper on which material is charged to a job and taken off the stock record.', 'issue', 'bill', 'Each issue to a job rests on a signed requisition.'),
    item('Spare plates left at one site are sent straight to another job nearby, without passing through the store.', 'transfer', 'back', 'The material moves between jobs, so one is credited and the other charged.'),
    item('An urgent repair takes cable from the next workshop, not from the central store.', 'transfer', 'issue', 'Nothing leaves the store; the material moves from one department to another.'),
    item('A week after a lot was entered in stock, faulty pieces are sent back to the supplier.', 'back', 'received', 'The goods are on the stock record already, so a separate paper takes them off.'),
    item('Goods already taken into stock turn out to be of the wrong grade and leave for the supplier.', 'back', 'transfer', 'They must be taken off the stock record in quantity and value.'),
  ],
});

const matchPaper = matchTemplate({
  id: 'C07.match-documents',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Match each document with the person or office that normally starts it.',
  heads: ['Document', 'Started by'],
  pairs: [
    ['Purchase requisition for a regular item', 'Storekeeper, when stock reaches the reorder level'],
    ['Purchase order', 'Buying department, after a supplier is chosen'],
    ['Goods received note', 'Receiving section, when goods come in'],
    ['Material requisition', 'Foreman of the job that will use the goods'],
    ['Bill of material', 'Drawing or design office, before work begins'],
    ['Quotation', 'A supplier who wants the order'],
    ['Purchase invoice', 'The supplier, after sending the goods'],
  ],
  hints: ['Think of the order of events: plan, ask, buy, receive, use.'],
});

const BUYING_FACTS: Fact[] = [
  fact('Central buying can win better prices by putting small needs together.', 'Central buying gives up quantity discounts, since each need is bought alone.', 'One large order carries more weight with a supplier than many small ones.'),
  fact('Buying by each department can answer special local needs faster.', 'Buying by each department makes local needs slower to meet.', 'No request has to travel to a central office and wait there.'),
  fact('A purchase order commits the buyer once its terms are met.', 'A purchase order is only an enquiry and commits nobody.', 'The firm must accept goods delivered on the terms it wrote.'),
  fact('A supplier’s invoice is checked with the order and the goods received note.', 'A supplier’s invoice is paid once it agrees with the order alone.', 'The order shows what was agreed, and the received note shows what came.'),
  fact('A low price is a poor bargain when the quality does not suit the work.', 'The lowest quotation is always the one to accept.', 'Quality, delivery time and terms of payment count along with the price.'),
  fact('Copies of the purchase order go to the store and to accounts.', 'The purchase order is shown only to the supplier.', 'The store must know what to expect, and accounts what to pay for.'),
  fact('A bill of material can take the place of many separate requisitions.', 'A bill of material can be used only after the job is finished.', 'It authorises all the material of a job in one paper, fixed in advance.'),
  fact('Goods with an unpaid received note at the year end point to a liability.', 'Goods with an unpaid received note at the year end are left out of the books.', 'They have come in, so the firm owes for them even without the invoice.'),
  fact('Asking for goods and approving the purchase should be separate duties.', 'One person should ask for goods, order them and pass the bill.', 'Splitting the duties makes a mistake or a fraud harder to hide.'),
];
const trueBuying = factTemplate({
  id: 'C07.true-buying', conceptId: 'c1', difficulty: 'easy', about: 'buying material', facts: BUYING_FACTS,
  hints: ['Ask what each person or paper is there to prevent.'],
});

// ---------------------------------------------------------------- c2

const STORE_FACTS: Fact[] = [
  fact('Under perpetual records the balance is known after each receipt and issue.', 'Under perpetual records the balance is known only at the year end.', 'Each movement is entered at once, so the record always shows a balance.'),
  fact('Continuous stocktaking checks a few items at a time all through the year.', 'Continuous stocktaking counts every item on the last day of the year.', 'Each item comes up several times a year, and work need not stop.'),
  fact('Perpetual records still need physical counts.', 'Perpetual records make physical counts needless.', 'Records show what should be there. Only a count shows what is there.'),
  fact('A bin card is kept by the store and shows quantities.', 'A bin card is kept by the cost office and shows values.', 'It hangs with the goods and is written up as they move.'),
  fact('The stores ledger is kept by the cost office and shows quantity and value.', 'The stores ledger is kept by the storekeeper and shows quantity only.', 'Keeping it away from the store gives an independent check on the bin cards.'),
  fact('An imprest store is refilled to a fixed quantity.', 'An imprest store is refilled with the same quantity each week.', 'It draws what was used, which differs from week to week, as in a petty cash system.'),
  fact('A code of letters and digits can name both the kind and the size of an item.', 'A code of letters and digits can name the price of an item only.', 'Letters may stand for the kind of material and digits for its form or size.'),
  fact('Central storage needs less supervision but more carrying about.', 'Central storage needs more supervisors but less carrying about.', 'All goods are watched in one place, though every department has to fetch from it.'),
  fact('Periodic stocktaking may bring work to a stop while goods are counted.', 'Periodic stocktaking never disturbs the work of the store.', 'Everything is counted at one time, so issues usually have to wait.'),
  fact('A surprise check is easier with continuous stocktaking.', 'A surprise check is easier with one count at the year end.', 'Nobody knows which items will be counted on a given day.'),
];
const trueStores = factTemplate({
  id: 'C07.true-stores-records', conceptId: 'c2', difficulty: 'medium', about: 'stores and stock records', facts: STORE_FACTS,
  hints: ['Who keeps the record, and what does it show?'],
});
const threeStores = statementsTemplate({
  id: 'C07.three-statements-stores', conceptId: 'c2', difficulty: 'complex', about: 'stores and stock records', facts: STORE_FACTS,
  hints: ['Records and counts do different work. Take each statement alone.'],
});

// ---------------------------------------------------------------- c3

const LEVEL_FACTS: Fact[] = [
  fact('The reorder level allows for the fastest use and the longest wait.', 'The reorder level allows for normal use and the shortest wait.', 'The firm must not run out even when both turn out badly.'),
  fact('The reorder level lies between the minimum and the maximum level.', 'The reorder level lies above the maximum level.', 'Stock falls past it on the way down to the minimum and rises past it when goods arrive.'),
  fact('An item bought only for one customer’s order needs no minimum level.', 'An item bought only for one customer’s order needs a high minimum level.', 'No stock of it is kept once the order is finished.'),
  fact('Goods that spoil quickly call for a low maximum level.', 'Goods that spoil quickly call for a high maximum level.', 'The more is held, the more may be lost before it is used.'),
  fact('A seasonal material may need a high maximum level.', 'A seasonal material must have a low maximum level.', 'It is bought in bulk while it is cheap and plentiful.'),
  fact('At the danger level, ordinary issues stop and a rush purchase is made.', 'At the danger level, the first ordinary order is placed.', 'The ordinary order went out long before, at the reorder level.'),
  fact('A larger order quantity raises the maximum level.', 'A larger order quantity raises the reorder level.', 'The reorder level depends on usage and waiting time alone.'),
  fact('A longer maximum lead time raises the reorder level.', 'A longer maximum lead time lowers the reorder level.', 'Stock has to last longer before the goods come.'),
  fact('Minimum level plus normal use in a normal wait gives the reorder level.', 'Minimum level plus the order quantity gives the reorder level.', 'Stock falls from the reorder level to the minimum level while a normal delivery is on its way.'),
  fact('The danger level is usually set below the minimum level.', 'The danger level is usually set above the reorder level.', 'Stock reaches it only when the cushion itself is being used up.'),
  fact('The maximum level uses minimum usage and the shortest lead time.', 'The maximum level uses maximum usage and the longest lead time.', 'Stock is highest when little was used and the goods came early.'),
];
const trueLevels = factTemplate({
  id: 'C07.true-stock-levels', conceptId: 'c3', difficulty: 'medium', about: 'stock levels', facts: LEVEL_FACTS,
  hints: ['Picture the stock falling day by day and rising when a lot comes in.'],
});

// ---------------------------------------------------------------- c4 and c5: true or false

const EOQ_FACTS: Fact[] = [
  fact('Bigger lots lower the yearly ordering cost.', 'Bigger lots lower the yearly carrying cost.', 'Fewer orders are placed, but more stock is held.'),
  fact('At the economic order quantity, ordering and carrying cost are equal.', 'At the economic order quantity, carrying cost is nil.', 'As lots grow, one cost falls and the other rises. Their total is lowest where they meet.'),
  fact('Rent of storage space that grows with the stock is a carrying cost.', 'Rent of storage space that grows with the stock is an ordering cost.', 'It is paid for holding goods, not for placing orders.'),
  fact('Interest on money tied up in stock is a carrying cost.', 'Interest on money tied up in stock is an ordering cost.', 'It grows with the stock held.'),
  fact('The cost of inspecting each lot that arrives is an ordering cost.', 'The cost of inspecting each lot that arrives is a carrying cost.', 'It comes once with every order, whatever its size.'),
  fact('The simple formula takes the price of a unit as fixed.', 'The simple formula allows for quantity discounts.', 'When the price changes with the lot, the total cost of each lot size has to be compared.'),
  fact('With a quantity discount, purchase cost belongs in the comparison.', 'With a quantity discount, only ordering and carrying cost are compared.', 'The price is no longer the same for every lot size.'),
  fact('A discount can be refused although it lowers the price.', 'A discount should be taken whenever it lowers the price.', 'Carrying the bigger lots may cost more than the discount saves.'),
];
const tfOrders = tfTemplate({ id: 'C07.tf-order-size', conceptId: 'c4', difficulty: 'easy', facts: EOQ_FACTS, hints: ['Does the cost come with each order or with each day in store?'] });
const threeOrders = statementsTemplate({
  id: 'C07.three-statements-order-size', conceptId: 'c5', difficulty: 'complex', about: 'order size and quantity discounts', facts: EOQ_FACTS,
  hints: ['For each cost, ask whether it grows with the number of orders or with the stock held.'],
});

// ---------------------------------------------------------------- c6

const whichAnalysis = classifyTemplate({
  id: 'C07.which-analysis',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    abc: { label: 'ABC analysis', means: 'ABC analysis ranks items by the value used in a year.' },
    ved: { label: 'VED analysis', means: 'VED analysis ranks items by how badly their absence hurts production.' },
    fsn: { label: 'FSN analysis', means: 'FSN analysis ranks items by how often they move.' },
    hml: { label: 'HML analysis', means: 'HML analysis ranks items by the price of one unit alone.' },
  },
  ask: 'Which analysis is this?',
  hints: ['By what are the items ranked: value used, need, movement or unit price?'],
  items: [
    item('Items are ranked by yearly use multiplied by price.', 'abc', 'hml', 'Value used in the year is the basis of ABC analysis.'),
    item('A manager finds that 8% of the items make up 72% of the money spent and watches those closely.', 'abc', 'hml', 'A few items carry most of the value, which is what ABC analysis brings out.'),
    item('The few items that take most of the year’s spending are ordered often in small lots, and the rest in bulk with few checks.', 'abc', 'fsn', 'The effort of control follows the value used.'),
    item('A cheap fuse is always kept in stock, because the whole line stops without it.', 'ved', 'abc', 'What counts is the harm done when it is missing, not its value.'),
    item('Spare parts are graded by how long the plant could run without each of them.', 'ved', 'fsn', 'The grades are vital, essential and desirable.'),
    item('A hospital grades its drugs by the danger to patients if one of them runs out.', 'ved', 'abc', 'Items are ranked by how much they are needed.'),
    item('Stock cards are searched for items with no issue in the last two years.', 'fsn', 'abc', 'Items that do not move at all are the N of FSN analysis.'),
    item('Items issued every day are moved to the shelves nearest the counter.', 'fsn', 'ved', 'Fast-moving items are found by how often they are issued.'),
    item('Goods are grouped as fast, slow and not moving, to decide what should be sold off.', 'fsn', 'ved', 'The basis is movement.'),
    item('Items that cost more than ₹ 5,000 each are kept under lock, however few are used.', 'hml', 'abc', 'Only the price of a unit is looked at: high, medium or low.'),
    item('The right to sign for an issue depends on the unit price of the item, not on yearly use.', 'hml', 'abc', 'Ranking by unit price alone is HML analysis.'),
    item('Parts are sorted into dear, middling and cheap by the price of one piece.', 'hml', 'abc', 'Yearly use plays no part, so it is not ABC analysis.'),
  ],
});

const CONTROL_FACTS: Fact[] = [
  fact('Class A items deserve the closest watch.', 'Class C items deserve the closest watch.', 'A few class A items hold most of the money spent.'),
  fact('An item of class C may still be vital to production.', 'An item of class C can never be vital to production.', 'ABC looks at value used. A cheap part can stop the whole plant.'),
  fact('Safety stock of class C items may be generous.', 'Safety stock of class C items must be kept as low as can be.', 'Holding more of them ties up little money.'),
  fact('Class A items are best ordered often, in small lots.', 'Class A items are best ordered once a year, in one large lot.', 'Small lots keep little money tied up in dear stock.'),
  fact('Many items with little value between them form class C.', 'A few items with most of the value form class C.', 'Class C is long in number and short in value.'),
  fact('A non-moving item should be looked at for sale or other use.', 'A non-moving item should be reordered to keep its level up.', 'It takes up space and money without being needed.'),
  fact('An essential item can be missed for a very short time only.', 'An essential item can be missed for months without harm.', 'Its absence soon costs the firm lost output, though not at once as with a vital item.'),
  fact('Selective control spends most effort where it saves most.', 'Selective control gives every item the same effort.', 'Equal care for thousands of items costs more than it saves.'),
];
const trueControl = factTemplate({
  id: 'C07.true-selective-control', conceptId: 'c6', difficulty: 'medium', about: 'ABC, VED and FSN analysis', facts: CONTROL_FACTS,
  hints: ['ABC looks at value, VED at need and FSN at movement.'],
});

// ---------------------------------------------------------------- c7

const JIT_FACTS: Fact[] = [
  fact('Just-in-time buying needs suppliers who are fully reliable.', 'Just-in-time buying works well with any supplier.', 'With almost no stock, one late or faulty delivery stops the work.'),
  fact('Just-in-time buying lowers the money tied up in stock.', 'Just-in-time buying raises the money tied up in stock.', 'Goods arrive as they are needed and are hardly stored.'),
  fact('Under just-in-time, goods come in small lots many times over.', 'Under just-in-time, goods come in a few very large lots.', 'Deliveries follow the pace of production.'),
  fact('With just-in-time buying, faulty goods must be stopped at the source.', 'With just-in-time buying, faulty goods can be replaced from safety stock.', 'There is hardly any spare stock to fall back on.'),
  fact('A high stock turnover shows that material is moving fast.', 'A high stock turnover shows that material lies long in store.', 'The average stock is used up many times in the year.'),
  fact('A low stock turnover may point to stock out of date.', 'A low stock turnover shows that stock is in short supply.', 'Goods that are hardly used pull the ratio down.'),
  fact('A very high stock turnover may bring a risk of running out.', 'A very high stock turnover removes any risk of running out.', 'It can mean that too little is held for the pace of work.'),
  fact('Stock turnover compares material used with average stock.', 'Stock turnover compares material bought with closing stock.', 'It asks how often the usual stock was used up.'),
  fact('Just-in-time buying lowers the risk of goods going out of date in store.', 'Just-in-time buying raises the risk of goods going out of date in store.', 'Little is held, and it is used at once.'),
];
const trueJit = factTemplate({
  id: 'C07.true-jit-and-turnover', conceptId: 'c7', difficulty: 'easy', about: 'just-in-time buying and stock turnover', facts: JIT_FACTS,
  hints: ['How long do goods lie in store in each case?'],
});
const tfJit = tfTemplate({ id: 'C07.tf-control', conceptId: 'c6', difficulty: 'medium', facts: [...CONTROL_FACTS, ...JIT_FACTS.slice(0, 4)], hints: ['Where is the money, and where is the risk?'] });

const whichCode = classifyTemplate({
  id: 'C07.which-code',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    letters: { label: 'Alphabetical code', means: 'An alphabetical code uses letters only.' },
    digits: { label: 'Numerical code', means: 'A numerical code uses whole numbers only, with a main number for the kind and nearby numbers for its forms.' },
    decimal: { label: 'Decimal code', means: 'A decimal code shows the group before the point and the sub-groups after it.' },
    block: { label: 'Block code', means: 'A block code keeps a whole range of numbers for each class of goods.' },
    mixed: { label: 'Combination code', means: 'A combination code joins letters and digits in one code.' },
  },
  ask: 'Which kind of code is this?',
  hints: ['Look for letters, digits, a decimal point or a range of numbers kept for one class.'],
  items: [
    item('Galvanised iron pipe is coded GIP, and copper rod CR.', 'letters', 'mixed', 'Letters stand for the material and its form, and no digit is used.'),
    item('Brass sheet is coded BS and brass wire BW.', 'letters', 'mixed', 'The code is made of letters alone.'),
    item('Copper is 400, copper wire is 410 and thin copper wire is 411.', 'digits', 'decimal', 'Whole numbers name the material and, step by step, its forms.'),
    item('Timber is 700. Teak is 720 and a teak plank is 723.', 'digits', 'decimal', 'Each further digit narrows the item down, with no letters and no decimal point.'),
    item('Aluminium is coded 5. Aluminium sheet is 5.20 and thin aluminium sheet is 5.21.', 'decimal', 'digits', 'The figures after the point name the sub-groups.'),
    item('Paint is 8, and the shades and sizes of paint are 8.10, 8.11, 8.12 and so on.', 'decimal', 'digits', 'The group stands before the point and its divisions after it.'),
    item('Numbers 1 to 499 are kept for raw material, 500 to 799 for spares and 800 to 999 for packing.', 'block', 'digits', 'A whole range of numbers belongs to each class.'),
    item('Any code from 3000 to 3999 is a consumable tool, and any code from 4000 to 4999 is a fuel.', 'block', 'digits', 'The range in which a number falls tells the class.'),
    item('Stainless steel is SS, and its bars, tubes and plates are SS01, SS02 and SS03.', 'mixed', 'letters', 'Letters give the material and digits its form. This is the kind most used.'),
    item('Cotton yarn of count 40 is coded CY40 and of count 60 CY60.', 'mixed', 'letters', 'The letters name the material and the digits its size.'),
  ],
});

export const wordTemplates: Template[] = [
  ...[whichPaper, matchPaper, trueBuying, whichCode, trueStores, threeStores, trueLevels, threeOrders, whichAnalysis, trueControl, trueJit].map((t) => twoMarks(t)),
  tfOrders,
  tfJit,
];
