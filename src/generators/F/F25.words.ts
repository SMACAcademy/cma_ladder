/**
 * F25 word templates: what each cost of stock is, how to treat an item by its value, need and movement, and what finance
 * asks of stores. The store records themselves belong to Paper 8 (C07).
 */
import type { Template } from '../api';
import { cat, classifyTemplate, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F23.shared';

type Cost = 'order' | 'carry' | 'short' | 'none';
const costKinds = classifyTemplate<Cost>({
  id: 'F25.which-cost-of-stock',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    order: cat('Ordering cost', 'This comes once with each order, whatever its size.'),
    carry: cat('Carrying cost', 'This grows with the stock that is kept.'),
    short: cat('Shortage cost', 'This comes when stock runs out.'),
    none: cat('Not relevant to the size of a lot', 'This stays the same, whatever lots are bought.'),
  },
  ask: 'Which kind of cost is this, when a company decides how much to buy at a time?',
  hints: ['Does the cost grow with the number of orders, with the stock, or with neither?'],
  items: [
    item('A lorry has to be hired for each delivery, full or half empty.', 'order', 'carry', 'Fewer deliveries mean fewer hires.'),
    item('An inspector is paid a fee for each lot that is checked on arrival.', 'order', 'none', 'The fee is due once a lot.'),
    item('The bank charges ₹ 750 for each letter of credit that is opened for an import lot.', 'order', 'carry', 'The charge comes with each lot.'),
    item('Interest is paid on the loan that finances the goods in store.', 'carry', 'order', 'More goods in store need a larger loan.'),
    item('Cartons of dye go bad if they lie on the shelf for too long.', 'carry', 'short', 'The more is kept, the more is lost.'),
    item('The insurer sets its premium on the average value of the goods in the godown.', 'carry', 'none', 'A larger stock has a larger premium.'),
    item('Phones on the shelf lose value as new models come out.', 'carry', 'order', 'The loss grows with the number of phones held.'),
    item('A customer goes to a rival, as the size asked for is sold out.', 'short', 'none', 'The sale is lost for want of stock.'),
    item('Workers stand idle for half a day, since the wire has run out.', 'short', 'carry', 'More stock would have kept them at work.'),
    item('Material is flown in at three times the usual freight to keep a promise to a customer.', 'short', 'order', 'The rush is needed only because stock ran out.'),
    item('The storekeeper has a fixed salary of ₹ 30,000 a month.', 'none', 'carry', 'The salary is the same with large and with small lots.'),
    item('The basic price per kg is the same for any quantity.', 'none', 'order', 'The year’s need costs the same in any lots.'),
  ],
});

type Way = 'tight' | 'safe' | 'loose' | 'sell';
const ways = classifyTemplate<Way>({
  id: 'F25.how-to-treat-an-item',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    tight: cat('Keep little, order often, and watch it closely', 'This suits items on which much money is spent and that are easy to get.'),
    safe: cat('Keep a generous safety stock', 'This suits cheap items without which the work stops.'),
    loose: cat('Buy in bulk and check now and then', 'This suits cheap, common items whose absence does little harm.'),
    sell: cat('Stop buying, and sell what is left', 'This suits items that nobody has used for a long time.'),
  },
  ask: 'Which policy fits this item best?',
  hints: ['How much money is in it, how badly is it needed, and does it move?'],
  items: [
    item('Copper makes up 45% of the yearly spend, and three mills in the same town deliver in two days.', 'tight', 'loose', 'Each day less of copper frees much money, and more can be had at short notice.'),
    item('Engines for mopeds cost ₹ 9,000 each, and the maker sends them each morning.', 'tight', 'safe', 'They are dear, and a daily supply makes a large stock needless.'),
    item('Gold is the largest item in a jeweller’s costs and can be bought on any day.', 'tight', 'loose', 'A stock of gold ties up a fortune.'),
    item('A fuse of ₹ 60 stops the whole line if it blows, and a new one takes three weeks to come.', 'safe', 'tight', 'A few more fuses cost next to nothing. A standstill costs a great deal.'),
    item('A small seal for the only boiler comes from abroad, costs ₹ 200, and takes two months.', 'safe', 'loose', 'Without the seal there is no steam.'),
    item('A hospital uses a cheap injection that saves lives and is hard to get.', 'safe', 'sell', 'To run out of it is not an option.'),
    item('Paper clips for the office cost ₹ 40 a box.', 'loose', 'tight', 'Watching them would cost more than they do.'),
    item('Wiping cloths are used every day, cost little, and are sold in every market.', 'loose', 'safe', 'Little money and little harm are at stake.'),
    item('Chalk for marking wood costs ₹ 5 a stick, and a pencil does as well.', 'loose', 'safe', 'It is cheap and easily replaced.'),
    item('Parts for a loom that was scrapped four years ago fill two racks.', 'sell', 'safe', 'No loom is left that could use them.'),
    item('Printed boxes still show the old name of the company and have not moved since.', 'sell', 'loose', 'They will not be used again.'),
    item('A lot of 400 brackets fits only a model that is no longer made or repaired.', 'sell', 'tight', 'Space and money are tied up for nothing.'),
  ],
});

const STOCK: Fact[] = [
  fact('Interest on the money in stock is a real cost, even if the company uses its own funds.', 'Interest on the money in stock is a cost only if the company borrows.', 'Its own funds could earn a return elsewhere.'),
  fact('Safety stock ties up money all year round.', 'Safety stock ties up money for half of the year.', 'It is meant to be there at any time, in full.'),
  fact('A higher cost of funds speaks for smaller lots.', 'A higher cost of funds speaks for larger lots.', 'It makes each unit in store dearer.'),
  fact('Shorter and surer delivery times allow a smaller safety stock.', 'Shorter and surer delivery times call for a larger safety stock.', 'There is less to guard against.'),
  fact('A discount for a large lot has to be weighed against the extra money in stock.', 'A discount for a large lot is worth taking whatever it does to the stock.', 'The larger stock needs funds, space and care.'),
  fact('Two companies with the same sales can need very different sums for stock.', 'Two companies with the same sales need the same sum for stock.', 'It depends on how fast each turns its stock over.'),
  fact('A very high stock turnover may be a sign that stock runs out too often.', 'A very high stock turnover is good for a company without exception.', 'With almost empty shelves, sales are lost.'),
  fact('Stock that has not moved for years should be sold for what it brings.', 'Stock that has not moved for years should be kept until it brings what it cost.', 'It takes up space and money each year, and its past cost cannot be changed.'),
  fact('Just in time asks for suppliers who deliver small lots of good quality on time.', 'Just in time asks for large safety stocks in place of good suppliers.', 'There is no spare stock to make up for a late or faulty lot.'),
  fact('Money freed from stock is freed once. The saving in carrying cost comes every year.', 'Money freed from stock is saved again every year.', 'The stock falls to a lower level and stays there.'),
];

const CONTROL: Fact[] = [
  fact('ABC analysis sorts items by the yearly value of their use.', 'ABC analysis sorts items by how badly the work needs them.', 'It shows where the money is.'),
  fact('VED analysis sorts items by how badly the work needs them.', 'VED analysis sorts items by the price of one unit.', 'The letters stand for vital, essential and desirable.'),
  fact('FSN analysis sorts items by how fast they move.', 'FSN analysis sorts items by where they are bought.', 'The letters stand for fast, slow and non-moving.'),
  fact('An item can be in class C by value and vital by need at the same time.', 'An item in class C by value cannot be vital by need.', 'The two analyses ask different questions.'),
  fact('Class A items deserve frequent orders and a close watch.', 'Class A items deserve large lots and a check once a year.', 'A small cut in their stock frees much money.'),
  fact('Non-moving items show money that could be freed.', 'Non-moving items show that the safety stock is just right.', 'They have not been used for a long time.'),
  fact('With fixed yearly need, larger lots mean fewer orders.', 'With fixed yearly need, larger lots mean more orders.', 'The need is divided by the size of the lot.'),
  fact('Near the economic order quantity, a small change of the lot hardly changes the total cost.', 'Near the economic order quantity, a small change of the lot changes the total cost sharply.', 'What one cost gains, the other nearly loses. So lots may be rounded.'),
  fact('An item that is both dear and vital needs a careful plan, not just a low stock.', 'An item that is both dear and vital should be kept at no stock at all.', 'Too much ties up money, and too little stops the work.'),
];

const CHOICES: Scene[] = [
  scene('A dealer’s bank limit is used up. A supplier offers 2% off for buying six months’ need of tiles at once, in place of one month’s need. Money costs 12% a year. What should the dealer think of first?', 'What the money for a larger stock costs', [
    ['The 2%, which is saved on every tile', 'Saw only the saving.', 'On average, two and a half months more of stock have to be paid for, at 1% a month.'],
    ['The time saved by placing fewer orders', 'Put a small point first.', 'It is worth something, but the limit is used up already.'],
    ['The praise from the supplier for a large order', 'Took goodwill for a gain.', 'It pays no interest.'],
  ], 'A discount is a return on the extra money tied up. The return must be more than the money costs, and the money must be there.'),
  scene('A works manager wants more safety stock of everything. The finance manager agrees for some items only. Which items should they be?', 'Those whose absence costs the most', [
    ['Those with the highest price for a unit', 'Went by the price.', 'Extra stock of dear items costs the most.'],
    ['Those that take up the least space', 'Looked at one small cost.', 'Money, not space, is often the main cost of stock.'],
    ['Those that have been in store the longest', 'Rewarded items that do not move.', 'More of them would only tie up more money.'],
  ], 'Safety stock is like insurance. It is worth its price where a shortage would be dear.'),
  scene('Sales of a shoe company are steady, but its stock has grown by half in a year. What should the finance manager look at first?', 'Which lines have stopped selling', [
    ['Whether the tax rate has changed this year', 'Looked in the wrong place.', 'Tax does not fill the shelves.'],
    ['How much more to borrow for the stock', 'Financed the trouble instead of finding it.', 'More money would only hide old stock.'],
    ['How to raise the safety stock of all lines', 'Made it worse.', 'There is already too much stock for the sales.'],
  ], 'Steady sales with rising stock mean that goods come in faster than they go out. Often a few lines have stopped moving.'),
  scene('A car maker wants to adopt just in time with a supplier 900 km away over a road that floods each July. What is the best comment?', 'Without a nearer or surer supply, it is risky', [
    ['It is ideal, as less stock is always better', 'Looked at the saving only.', 'One flood would stop the line.'],
    ['It works if the invoices are paid on time', 'Took payment for delivery.', 'Prompt payment does not keep a road dry.'],
    ['It needs a larger lot from the supplier', 'Turned the idea round.', 'Just in time lives on small and frequent lots.'],
  ], 'Just in time replaces stock by sureness of supply. Where supply is not sure, some stock has to stay.'),
  scene('The economic order quantity of a valve is 480 units, and valves are packed in boxes of 100. What should the company order?', 'Five boxes, as costs hardly change near 480', [
    ['Exactly 480, since any other lot is much dearer', 'Took the lowest point for a sharp one.', 'The curve of total cost is flat near its lowest point.'],
    ['Ten boxes, to be on the safe side', 'Went far from the lowest point.', 'Twice the lot costs a quarter more in ordering and carrying.'],
    ['One box at a time, to keep stock low', 'Looked at one cost only.', 'Ordering costs would be nearly five times as high.'],
  ], 'The formula gives a guide, not a command. 500 units cost almost the same as 480.'),
  scene('A store manager reports that stock has fallen by ₹ 20 lakh and calls it a yearly saving of ₹ 20 lakh. What is right?', 'Cash once, and its carrying cost each year', [
    ['The profit of each year rises by ₹ 20 lakh', 'Took cash freed for profit.', 'Less stock is not income. It is a change from goods to cash.'],
    ['Nothing is saved, as the goods were paid long ago', 'Overlooked what the cash can do.', 'It can repay loans or be used elsewhere, year after year.'],
    ['The saving is the profit on the goods sold off', 'Mixed up a sale and a lower level of stock.', 'What counts is the money no longer tied up.'],
  ], 'With carrying cost of 20%, the yearly saving is ₹ 4 lakh, and ₹ 20 lakh of cash comes in once.'),
  scene('A chemist sorts 2,000 medicines. Some are cheap, save lives, and are asked for twice a year. How should the chemist treat them?', 'Keep them in stock, whatever their sales', [
    ['Drop them, as they hardly move', 'Used movement alone.', 'Slow movement does not make them needless.'],
    ['Watch them daily, as their value is high', 'Mixed up need and value.', 'They are cheap. It is the need that is high.'],
    ['Order them when a patient asks for one', 'Forgot how urgent they are.', 'A patient in danger cannot wait for a delivery.'],
  ], 'By value they are class C, by movement slow, and by need vital. Here the need decides, and they cost little to keep.'),
  scene('Raw material has become scarce, and its price is likely to rise by a third in two months. How large should the next order be?', 'Larger, if money and space can be found', [
    ['The same as before, as the formula says', 'Trusted a formula that assumes a steady price.', 'The economic order quantity takes price and supply as fixed.'],
    ['Smaller, as the material has become dear', 'Got the timing wrong.', 'It will be dearer in two months.'],
    ['None at all, until the new price is clear', 'Waited in the face of scarcity.', 'Production might stop meanwhile.'],
  ], 'The formula does not see a rise in price. Buying ahead may pay, but only after its cost and its risk are weighed.'),
];

export const wordTemplates: Template[] = [
  ...[
    costKinds,
    ways,
    factTemplate({ id: 'F25.true-money-in-stock', conceptId: 'c6', difficulty: 'easy', about: 'money in stock', facts: STOCK, hints: ['What does stock tie up, and for how long?'] }),
    statementsTemplate({ id: 'F25.three-statements-control', conceptId: 'c5', difficulty: 'complex', about: 'control of stock', facts: CONTROL, hints: ['Does the statement speak of value, of need or of movement?'] }),
    sceneTemplate({ id: 'F25.what-finance-would-say', conceptId: 'c7', difficulty: 'medium', scenes: CHOICES, hints: ['Which costs change, and what would go wrong without the stock?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F25.tf-stock', conceptId: 'c1', difficulty: 'easy', facts: STOCK, hints: ['What does stock tie up, and for how long?'] }),
];
