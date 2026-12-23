/**
 * C08 word templates: what belongs in material cost (c1), methods of pricing issues (c2 to c4), stock checks (c5),
 * slow stock (c6) and waste, scrap, spoilage and defectives (c7). Every question comes from a bank of our own.
 */
import type { Template } from '../api';
import { classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const inOrOut = classifyTemplate({
  id: 'C08.in-or-out-of-material-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    add: { label: 'Added to material cost', means: 'Costs of buying the goods and bringing them in are added.' },
    less: { label: 'Taken off material cost', means: 'What lowers the price or comes back to the firm for the goods is taken off.' },
    loss: { label: 'Kept out, as it comes from delay or fault', means: 'Costs that come from delay, fault or accident are kept out of material cost.' },
    money: { label: 'Kept out, as it is a finance matter', means: 'Interest and the like are the price of money, not of material.' },
  },
  ask: 'How is this treated in the cost of the material?',
  hints: ['Is it the price of the goods, the price of money, or the price of a mistake?'],
  items: [
    item('Freight paid to bring steel from the mill to the factory.', 'add', 'loss', 'The goods are of use only once they are at the factory.'),
    item('Customs duty on an imported chemical. It cannot be claimed back.', 'add', 'less', 'The firm bears the duty in the end, so it is part of the cost.'),
    item('Insurance of a consignment while it is on the road.', 'add', 'money', 'It is paid to bring in the goods safely.'),
    item('Commission paid to an agent for buying cotton.', 'add', 'money', 'It is paid to obtain the goods.'),
    item('A trade discount of 15% shown on the supplier’s bill.', 'less', 'money', 'It lowers the price really agreed for the goods.'),
    item('A rebate the supplier gives because the year’s purchases passed a set quantity.', 'less', 'money', 'It lowers the price of the goods bought.'),
    item('A government subsidy received on the purchase of a raw material.', 'less', 'add', 'It lowers what the material costs the firm.'),
    item('GST in the bill of a registered firm that takes full credit for it.', 'less', 'add', 'If the bill includes it, it is taken off, because the firm gets it back as a credit.'),
    item('A charge from the railway because the wagons were unloaded two days late.', 'loss', 'add', 'It comes from delay, not from buying or moving the goods.'),
    item('A penalty paid for breaking a rule while importing solvents.', 'loss', 'add', 'A penalty is never part of the cost of material.'),
    item('Goods worth ₹ 40,000 destroyed when a lorry overturned.', 'loss', 'add', 'The loss is abnormal, so the goods that arrived do not bear it.'),
    item('Interest on a bank loan taken to buy a season’s stock of jute.', 'money', 'add', 'It is a finance cost, however the loan was used.'),
    item('Extra paid because the rupee fell between the purchase and the payment.', 'money', 'add', 'The cost is fixed at the rate on the day of purchase. What follows is a finance matter.'),
    item('Interest charged by a supplier for paying the bill after its due date.', 'money', 'loss', 'It is the price of extra time to pay.'),
  ],
});

const COST_FACTS: Fact[] = [
  fact('Material cost starts from the price after trade discount.', 'Material cost starts from the price before trade discount.', 'The trade discount lowers the price agreed for the goods.'),
  fact('A normal loss on the way raises the cost per kg of what arrives.', 'A normal loss on the way is written off as a loss of the period.', 'The loss is expected, so the goods that arrive bear it.'),
  fact('A tax for which the buyer gets credit is kept out of material cost.', 'A tax for which the buyer gets credit is added to material cost.', 'The credit gives the money back, so it is no cost to the firm.'),
  fact('A tax for which no credit is allowed is part of material cost.', 'A tax for which no credit is allowed is a finance cost.', 'The firm bears it as part of what the goods cost.'),
  fact('Imported goods are costed at the rate on the day of purchase.', 'Imported goods are costed at the rate on the day of payment.', 'A later change in the rate has to do with the time of payment, not with the goods.'),
  fact('A container without which the goods cannot be kept is primary packing.', 'A container without which the goods cannot be kept is secondary packing.', 'A bottle for medicine is primary packing and part of the cost of producing the goods.'),
  fact('Packing used only to carry goods to buyers is a distribution cost.', 'Packing used only to carry goods to buyers is a direct material.', 'A wooden crate for the journey is needed for delivery and not for the product.'),
  fact('Parts made in the firm’s own shop are priced at their cost of production.', 'Parts made in the firm’s own shop are priced as if bought outside.', 'Material, wages, direct expenses and production overheads count. No profit, interest or selling cost is added.'),
  fact('Large spares that serve for years are treated as plant and depreciated.', 'Large spares that serve for years are charged in full when they are bought.', 'They meet the test of plant and equipment. Other spares are stock and become a cost when they are used.'),
  fact('What an outside firm charges to process the buyer’s material is part of material cost.', 'What an outside firm charges to process the buyer’s material is a selling cost.', 'The material is ready for use only after this work.'),
  fact('A subsidy received on a material lowers its cost.', 'A subsidy received on a material leaves its cost as it was.', 'The firm bears only what is left after the subsidy.'),
];
const trueCost = factTemplate({
  id: 'C08.true-material-cost', conceptId: 'c1', difficulty: 'medium', about: 'the cost of material', facts: COST_FACTS,
  hints: ['Ask what the goods cost the firm in the end, if all goes normally.'],
});

// ---------------------------------------------------------------- c2 and c3

const FIFO_FACTS: Fact[] = [
  fact('Under FIFO, closing stock carries the prices of the latest receipts.', 'Under FIFO, closing stock carries the prices of the oldest receipts.', 'The oldest goods are priced out first, so the newest are left.'),
  fact('Under FIFO, one issue may be priced at two or more rates.', 'Under FIFO, each issue is priced at one rate only.', 'When the oldest lot runs out, the rest comes from the next lot.'),
  fact('When prices rise, FIFO charges jobs with older and lower prices.', 'When prices rise, FIFO charges jobs with the latest prices.', 'Issues follow the order of receipt, so they lag behind the market.'),
  fact('FIFO is an order for prices. The goods may move in another order.', 'FIFO can be used only if the oldest goods really leave first.', 'It is a rule for costing. Good storekeeping often follows the same order, but need not.'),
  fact('Two like jobs on one day can bear different prices under FIFO.', 'Two like jobs on one day always bear the same price under FIFO.', 'The first may use up the old lot and the second begin the new one.'),
  fact('FIFO charges no made-up price: each rate was really paid.', 'FIFO charges a price that may never have been paid.', 'It is the average methods that can give such a price.'),
  fact('With many lots at changing prices, FIFO makes clerical work heavier.', 'With many lots at changing prices, FIFO needs no record of lots.', 'The balance of each lot has to be followed until it is used up.'),
  fact('When prices fall, FIFO gives a lower closing stock than the average method.', 'When prices fall, FIFO gives a higher closing stock than the average method.', 'What is left carries the latest prices, which are now the lowest.'),
];
const trueFifo = factTemplate({
  id: 'C08.true-first-in-first-out', conceptId: 'c2', difficulty: 'easy', about: 'pricing issues by first in, first out (FIFO)', facts: FIFO_FACTS,
  hints: ['Which goods are priced out first, and which are left?'],
});

const AVERAGE_FACTS: Fact[] = [
  fact('A receipt at a new price changes the weighted average rate.', 'An issue changes the weighted average rate.', 'Goods at another price move the value per unit. An issue goes out at the average, so it does not.'),
  fact('The weighted average takes the quantities bought into account.', 'The weighted average looks at prices and leaves out quantities.', 'Total value is divided by total quantity.'),
  fact('The weighted average evens out ups and downs in prices.', 'The weighted average makes issue prices swing more than FIFO.', 'Old and new prices are mixed, so each change shows only in part.'),
  fact('A receipt at the average rate itself leaves the rate as it was.', 'Every receipt changes the average rate.', 'Adding goods at the same price does not move the average.'),
  fact('An average rate may be a price at which nothing was ever bought.', 'An average rate is always a price that was really paid.', 'It lies between the prices paid.'),
  fact('Simple average pricing can leave a stock value that makes no sense.', 'Simple average pricing always clears the exact cost of the goods.', 'It takes no notice of quantities, so issues may take out too much or too little value.'),
  fact('A shortage found in store leaves the average rate unchanged.', 'A shortage found in store lowers the average rate.', 'The missing goods are taken off at the average rate, like an issue.'),
  fact('In a running stores ledger, a new weighted average is worked out after each receipt.', 'In a running stores ledger, the first weighted average is kept for the year.', 'Each receipt may change the value of the stock per unit.'),
];
const tfAverage = tfTemplate({ id: 'C08.tf-weighted-average', conceptId: 'c3', difficulty: 'easy', facts: AVERAGE_FACTS, hints: ['Average rate = value in stock ÷ quantity in stock. What changes it?'] });
const threeAverage = statementsTemplate({
  id: 'C08.three-statements-average', conceptId: 'c3', difficulty: 'complex', about: 'average prices', facts: AVERAGE_FACTS,
  hints: ['Average rate = value in stock ÷ quantity in stock. Try each statement with small figures.'],
});

// ---------------------------------------------------------------- c4

const whichMethod = classifyTemplate({
  id: 'C08.which-pricing-method',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    fifo: { label: 'First in, first out', means: 'FIFO prices issues from the oldest lot in stock.' },
    lifo: { label: 'Last in, first out', means: 'LIFO prices issues from the latest lot in stock.' },
    average: { label: 'Weighted average', means: 'The weighted average divides the value in stock by the quantity in stock.' },
    specific: { label: 'Specific price', means: 'The specific price method charges a job with the price of the very goods bought for it.' },
    standard: { label: 'Standard price', means: 'A standard price is fixed in advance and kept for a period.' },
    inflated: { label: 'Inflated price', means: 'An inflated price is raised so that a normal loss in store is recovered.' },
    base: { label: 'Base stock', means: 'The base stock method keeps a fixed quantity at its old price for ever.' },
  },
  ask: 'Which method of pricing issues is this?',
  hints: ['Look for what fixes the price: the order of lots, an average, a plan or a particular job.'],
  items: [
    item('An issue of 300 kg is priced from the oldest lot, and when that ends, from the next one.', 'fifo', 'average', 'The lots are used up in the order in which they came.'),
    item('What is left in store at the year end carries the prices of the last few receipts.', 'fifo', 'lifo', 'The early lots have been priced out, so the late ones are left.'),
    item('Jobs are charged with the price of the latest receipt first, and older lots stay in the books.', 'lifo', 'fifo', 'The last lot to come in is the first to be priced out.'),
    item('For years a layer of old, cheap stock stays in the cost records, while each issue takes the newest price.', 'lifo', 'base', 'New lots go out first, so old layers stay behind. No quantity was fixed for them.'),
    item('After each receipt the clerk divides the value in stock by the quantity in stock.', 'average', 'standard', 'The rate comes from both value and quantity, and it moves with each receipt.'),
    item('All issues between two receipts take one rate, which lies between the old and the new price.', 'average', 'fifo', 'Old and new goods are mixed into one rate.'),
    item('Marble bought for one hotel lobby is charged to that job at the price paid for it.', 'specific', 'fifo', 'The goods were bought for one job and can be told apart.'),
    item('A shipyard buys an engine for one ship and charges just that amount to it.', 'specific', 'standard', 'The price belongs to the very item that is used.'),
    item('The issue price of flour was fixed in April for the year, and a difference account takes the gap.', 'standard', 'average', 'The price was set in advance and does not follow the receipts.'),
    item('Issues take a planned rate, so that a change in the bill shows how well the buyers did.', 'standard', 'specific', 'A plan fixed in advance is the yardstick for the price really paid.'),
    item('Timber bought at ₹ 90 is issued at ₹ 100, because one tenth dries away in the store.', 'inflated', 'standard', 'The price is raised so that the timber issued bears the cost of what dries away.'),
    item('Coal is issued a little above cost, just enough to cover what is lost in handling.', 'inflated', 'average', 'The addition recovers a normal loss.'),
    item('The first 500 kg are treated as always in store and stay at the price paid long ago.', 'base', 'lifo', 'A fixed quantity is never priced out in normal times.'),
    item('A firm holds that 2,000 litres must always fill its tanks, and never charges them to a job.', 'base', 'inflated', 'That quantity is looked on as part of the plant.'),
  ],
});

const TRENDS = { rise: 'Prices of a material rose steadily through the year.', fall: 'Prices of a material fell steadily through the year.', flat: 'The price of a material did not change through the year, and the opening stock had been bought at the same price.' } as const;
const ASKS = {
  stock: 'highest value of closing stock',
  issues: 'highest material cost charged to jobs',
  profit: 'highest profit in the cost records',
} as const;
const NAMES = { fifo: 'First in, first out', lifo: 'Last in, first out', average: 'Weighted average', same: 'None: all three give the same' } as const;
type Name = keyof typeof NAMES;
const answerFor = (trend: keyof typeof TRENDS, ask: keyof typeof ASKS): Name => {
  if (trend === 'flat') return 'same';
  // Under FIFO the latest prices stay in stock. A high stock value goes with a low cost of issues and a high profit.
  return (trend === 'rise') === (ask !== 'issues') ? 'fifo' : 'lifo';
};
const trendText = (t: keyof typeof TRENDS, a: keyof typeof ASKS) =>
  `${TRENDS[t]} A firm compares three methods of pricing issues for its cost records: first in, first out, last in, first out, and the weighted average. Which one gives the ${ASKS[a]}?`;
const trendWhy = (t: keyof typeof TRENDS, a: keyof typeof ASKS): string => {
  if (t === 'flat') return 'With one price all year, every lot and every average carries that price, so the method makes no difference.';
  const [newest, first] = t === 'rise' ? ['highest', 'fifo'] : ['lowest', 'lifo'];
  const base = `The newest prices are the ${newest}. Under FIFO they stay in stock and under LIFO they go to jobs.`;
  const end = { stock: 'gives the highest closing stock', issues: 'charges jobs with the highest prices', profit: 'charges the lowest cost and shows the highest profit' }[a];
  const name = a === 'issues' ? (first === 'fifo' ? 'LIFO' : 'FIFO') : first === 'fifo' ? 'FIFO' : 'LIFO';
  return `${base} So ${name} ${end}. The weighted average lies between the two.`;
};
const trend = computedTextTemplate({
  id: 'C08.method-when-prices-move', conceptId: 'c4', difficulty: 'medium',
  build(rng) {
    const t = rng.pick(['rise', 'fall', 'rise', 'fall', 'flat'] as const);
    const a = rng.pick(['stock', 'issues', 'profit'] as const);
    const right = answerFor(t, a);
    const why = trendWhy(t, a);
    const lure: Name = right === 'fifo' ? 'lifo' : 'fifo';
    const slip: Record<Name, string> = {
      fifo: t === 'flat' ? 'Expected FIFO to differ although the price never moved.' : 'Mixed up which prices FIFO leaves in stock.',
      lifo: t === 'flat' ? 'Expected LIFO to differ although the price never moved.' : 'Mixed up which prices LIFO leaves in stock.',
      average: 'Took the average for an extreme.',
      same: 'Thought that the method never matters.',
    };
    return {
      text: trendText(t, a),
      conventions: ['The comparison is for cost records only. Stock in the financial statements may not be valued by last in, first out.'],
      hints: ['Which goods are still in stock at the end under each method, the oldest or the newest?'],
      working: [{ title: 'Reasoning', text: why }],
      explanation: why,
      correct: NAMES[right],
      errors: (Object.keys(NAMES) as Name[]).filter((k) => k !== right).map((k) => err(NAMES[k], slip[k], why, k === lure ? true : undefined)),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const dear = /rose/.test(t) ? 1 : /fell/.test(t) ? -1 : 0;
    if (dear === 0) return NAMES.same;
    return NAMES[dear * (/cost charged/.test(t) ? -1 : 1) > 0 ? 'fifo' : 'lifo'];
  },
});

const METHOD_FACTS: Fact[] = [
  fact('Last in, first out is not allowed for stock in the financial statements.', 'Last in, first out is allowed for stock in the financial statements.', 'The accounting standards on inventories leave it out, though the cost standard still names it for cost records.'),
  fact('The method chosen for issue prices is followed from period to period.', 'The method for issue prices may be changed freely from month to month.', 'Costs of two periods can be compared only if they are worked out in one way.'),
  fact('With a standard price, the gap between plan and bill is shown apart.', 'With a standard price, no gap between plan and bill can arise.', 'The price paid seldom equals the plan. The gap shows how buying went.'),
  fact('Under the cost standard, the price variance on material kept at standard price is part of material cost.', 'Under the cost standard, the price variance on material kept at standard price is left out of material cost.', 'It is the gap between the plan and what the goods really cost. Only an abnormal part is kept out.'),
  fact('The specific price method suits costly goods bought for one job.', 'The specific price method suits cheap goods used by every job.', 'The goods must be few enough to be told apart.'),
  fact('An inflated price spreads a normal loss in store over the goods issued.', 'An inflated price adds a profit to the goods issued.', 'The addition only brings back the cost of what was normally lost.'),
  fact('Replacement price charges jobs with today’s market price.', 'Replacement price charges jobs with the oldest price in stock.', 'It shows what it would cost to buy the goods again on the day of issue.'),
  fact('When prices rise, last in, first out charges jobs near the current price.', 'When prices rise, last in, first out charges jobs far below the current price.', 'The latest lot is priced out first.'),
  fact('Issues and closing stock together equal the cost of all goods in hand.', 'Issues and closing stock together depend on the method of pricing.', 'FIFO, LIFO and the weighted average only divide the same total in another way.'),
];
const threeMethods = statementsTemplate({
  id: 'C08.three-statements-methods', conceptId: 'c4', difficulty: 'complex', about: 'methods of pricing issues', facts: METHOD_FACTS,
  hints: ['Keep cost records and financial statements apart.'],
});

// ---------------------------------------------------------------- c5

const difference = classifyTemplate({
  id: 'C08.treatment-of-stock-difference',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    record: { label: 'Correct the entries in the record', means: 'If the goods are right and the paper is wrong, only the record is corrected.' },
    normal: { label: 'Leave it in the cost of production', means: 'A loss that cannot be avoided is a cost of normal working.' },
    abnormal: { label: 'Charge the Costing Profit and Loss Account', means: 'A loss that should not have happened is kept out of the cost of output.' },
    claim: { label: 'Claim it from the supplier', means: 'Goods billed but not delivered are the supplier’s to make good.' },
  },
  ask: 'What should be done about this difference?',
  hints: ['Are goods missing, or only an entry?', 'If goods are missing, was the loss to be expected?'],
  items: [
    item('The bin card shows 60 units too many. An issue of 60 was written on the card of another item.', 'record', 'abnormal', 'Nothing is missing. Two cards need a correcting entry.'),
    item('A receipt of 450 was written as 540, and the count finds just what 450 would give.', 'record', 'claim', 'The digits were exchanged. The goods agree with the right figure.'),
    item('A return from the workshop was put on the shelf, but nobody wrote it up.', 'record', 'normal', 'The goods are there, and only the entry is missing.'),
    item('Camphor in store loses a little weight in the air each month, at the usual rate.', 'normal', 'abnormal', 'It lies in the nature of the material and cannot be avoided.'),
    item('Cutting wire from a large coil into small lots loses about half a kilogram in a hundred, as always.', 'normal', 'record', 'Breaking bulk always costs a little material.'),
    item('Grain dries out in the warm months by the percentage that the firm has always allowed.', 'normal', 'claim', 'The loss is within what is expected.'),
    item('Rain comes through a broken roof and ruins twelve sacks of cement.', 'abnormal', 'normal', 'A sound roof would have prevented it.'),
    item('Forty copper rods are stolen from the store at night.', 'abnormal', 'normal', 'Theft is no part of normal working.'),
    item('Fire destroys a rack of paint that was not insured.', 'abnormal', 'claim', 'It is an accident, so output does not bear it.'),
    item('The store loses three times the usual weight of soda, because the lids were left open.', 'abnormal', 'normal', 'What goes beyond the usual loss comes from carelessness.'),
    item('The bill is for 500 bags, but the received note, signed by the driver, shows 480.', 'claim', 'record', 'The missing bags were never delivered.'),
    item('A sealed drum billed as 50 litres holds only 44 when the store opens it on arrival.', 'claim', 'normal', 'The supplier billed more than was sent.'),
  ],
});

const CHECK_FACTS: Fact[] = [
  fact('A physical count compares the goods with the stock record.', 'A physical count compares the bin card with the stores ledger.', 'Two records can agree with each other and still differ from the goods.'),
  fact('Those who count the stock should not be those who keep it.', 'The storekeeper is the best person to check the store.', 'An independent count finds mistakes and discourages theft.'),
  fact('Receipts and issues during a count have to be kept apart.', 'Receipts and issues during a count make no difference.', 'Otherwise some goods are counted twice and others not at all.'),
  fact('Goods held for a customer are left out of the firm’s own stock.', 'Goods held for a customer are counted as the firm’s own stock.', 'They lie in the store, but they belong to someone else.'),
  fact('The stock record is corrected only after a difference is explained.', 'The stock record is corrected at once and the cause is left alone.', 'A silent correction would hide theft and careless work.'),
  fact('Goods returned to store by a job lower the material cost of the job.', 'Goods returned to store by a job leave the cost of the job as it was.', 'The job is credited with the price at which they were issued.'),
  fact('Goods returned to the supplier are taken off in quantity and value.', 'Goods returned to the supplier are taken off in quantity only.', 'The firm no longer has them and no longer owes for them.'),
  fact('A small surplus may come from an issue weighed a little short.', 'A surplus always means that a receipt was not entered.', 'Several causes can lie behind a surplus, so each has to be looked into.'),
  fact('Costly items are counted more often than cheap ones.', 'Costly and cheap items must be counted equally often.', 'Effort goes where a mistake would cost the most.'),
];
const trueChecks = factTemplate({
  id: 'C08.true-stock-checks', conceptId: 'c5', difficulty: 'easy', about: 'returns and stock checks', facts: CHECK_FACTS,
  hints: ['A record says what should be there. A count says what is there.'],
});

// ---------------------------------------------------------------- c6

const whichStock = classifyTemplate({
  id: 'C08.kind-of-slow-stock',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    fast: { label: 'Fast-moving', means: 'Fast-moving goods are drawn often and turn over many times a year.' },
    slow: { label: 'Slow-moving', means: 'Slow-moving goods are still drawn, but seldom for the stock held.' },
    dormant: { label: 'Non-moving', means: 'Non-moving goods have not been drawn for a long time, though they could still be used.' },
    obsolete: { label: 'Obsolete', means: 'Obsolete goods can no longer be used in the firm at all.' },
  },
  ask: 'What kind of stock is this?',
  hints: ['Is it still drawn? If not, could it be used again?'],
  items: [
    item('Sugar in a sweet factory: a week’s stock, refilled every Monday.', 'fast', 'slow', 'It turns over about fifty times a year.'),
    item('Bolts drawn from the store by several jobs each day.', 'fast', 'slow', 'They are drawn all the time.'),
    item('Packing film whose average stock is used up and replaced ten times a year.', 'fast', 'slow', 'Ten turns a year is quick.'),
    item('A special grease drawn twice a year from a drum that lasts two years.', 'slow', 'dormant', 'It is still drawn, but the stock is large for its use.'),
    item('Large flanges: 300 in store, and about 200 used in a year.', 'slow', 'dormant', 'They are used, but the stock would last a year and a half.'),
    item('Winter paint of which the stock turns over about once a year.', 'slow', 'fast', 'It moves, but slowly.'),
    item('A roll of copper sheet that no job has asked for in three years. Jobs of that kind may come again.', 'dormant', 'obsolete', 'It lies idle now but has not lost its use.'),
    item('Spare motors for a machine that still runs. None has been drawn for four years.', 'dormant', 'obsolete', 'The machine is still there, so they may yet be needed.'),
    item('Good canvas, untouched since a customer stopped ordering tents two years ago.', 'dormant', 'slow', 'It has not moved at all, but another order could use it.'),
    item('Parts for a machine that the firm scrapped last year and that nobody else runs.', 'obsolete', 'dormant', 'The machine is gone, so the parts have lost their use.'),
    item('Printed cartons with a brand name that the firm has given up.', 'obsolete', 'dormant', 'They can never be used for the new brand.'),
    item('Circuit boards for a radio model that has been replaced by a new design.', 'obsolete', 'slow', 'The new design does not take them.'),
  ],
});

const SLOW_FACTS: Fact[] = [
  fact('A low turnover ratio points to slow stock.', 'A high turnover ratio points to slow stock.', 'The ratio falls when little is used for the stock held.'),
  fact('Dormant stock may be kept if a future use can be expected.', 'Dormant stock must be scrapped at the end of the year.', 'It has lost its movement, not its use.'),
  fact('Obsolete stock is best sold soon, while it still has a price.', 'Obsolete stock is best kept until its price rises.', 'It has no use left in the firm, and waiting only adds storage cost.'),
  fact('An abnormal loss on obsolete stock is kept out of cost.', 'An abnormal loss on obsolete stock is added to this month’s jobs.', 'The jobs of the month did not cause it, so it goes to the Costing Profit and Loss Account.'),
  fact('Slow stock ties up money, space and care.', 'Slow stock costs nothing once it is paid for.', 'Interest, storage and insurance go on as long as it lies there.'),
  fact('Standard parts help to keep stock from becoming obsolete.', 'Special parts for each model help to keep stock from becoming obsolete.', 'A part that fits many products finds a use when one model ends.'),
  fact('A regular report by age of stock shows what no longer moves.', 'The purchase order file shows what no longer moves.', 'Age since the last issue tells how long an item has lain idle.'),
  fact('Stock that will not bring back its cost is written down in the accounts.', 'Stock that will not bring back its cost stays at cost in the accounts.', 'Accounting standards never show stock above what it will bring in.'),
  fact('The order for slow items is made smaller or stopped.', 'The order for slow items is made larger to win a discount.', 'The stock in hand has to be used up first.'),
];
const trueSlow = factTemplate({
  id: 'C08.true-slow-stock', conceptId: 'c6', difficulty: 'medium', about: 'slow, idle and obsolete stock', facts: SLOW_FACTS,
  hints: ['Idle goods may still have a use. Obsolete goods have none.'],
});
const tfSlow = tfTemplate({ id: 'C08.tf-slow-stock', conceptId: 'c6', difficulty: 'medium', facts: SLOW_FACTS, hints: ['Think of the money tied up, and of whether the goods still have a use.'] });

// ---------------------------------------------------------------- c7

const kind = classifyTemplate({
  id: 'C08.waste-scrap-spoilage-defective',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    waste: { label: 'Waste', means: 'Waste is material that is lost or has no value.' },
    scrap: { label: 'Scrap', means: 'Scrap is what is left over from the material and can be sold or used for a little.' },
    spoiled: { label: 'Spoilage', means: 'Spoiled units are so badly damaged that they cannot be put right.' },
    defective: { label: 'Defectives', means: 'Defective units can be put right with some extra work.' },
  },
  ask: 'What is this called?',
  hints: ['Is it left-over material or a faulty unit?', 'Has it a value? Can it be put right?'],
  items: [
    item('Smoke and vapour that escape while resin is boiled.', 'waste', 'scrap', 'The material is gone and brings in nothing.'),
    item('Dust from a grinding wheel that has to be carted away at the firm’s cost.', 'waste', 'scrap', 'Nobody pays for it.'),
    item('Weight that wet clay loses as it dries in the kiln.', 'waste', 'spoiled', 'Part of the material disappears. No unit is damaged.'),
    item('Brass turnings from a lathe, sold to a foundry by the kilogram.', 'scrap', 'waste', 'They are left over from the material and bring in a small price.'),
    item('Strips of leather left after shoe uppers are cut, bought by a maker of key rings.', 'scrap', 'waste', 'The left-over has a small value.'),
    item('Ends of steel bars that are collected and melted again.', 'scrap', 'spoiled', 'They are pieces of material that can be used again.'),
    item('Glass bowls that crack in cooling. They cannot be mended.', 'spoiled', 'defective', 'The units are damaged for good.'),
    item('Shirts cut in the wrong size, sold as they are to a trader in seconds.', 'spoiled', 'defective', 'They cannot be brought up to standard, so they go for a low price.'),
    item('Bread burnt black in the oven and given up.', 'spoiled', 'waste', 'Whole units are ruined after labour and overheads were spent on them.'),
    item('Table fans whose blades wobble. A mechanic sets them right in ten minutes.', 'defective', 'spoiled', 'A little extra work makes them good.'),
    item('Cupboards with poor paint that are rubbed down and painted again.', 'defective', 'spoiled', 'They can be brought up to standard at an extra cost.'),
    item('Clocks that run slow and are sent back to the bench to be adjusted.', 'defective', 'scrap', 'The units can be put right.'),
  ],
});

const matchTreatment = matchTemplate({
  id: 'C08.match-treatment-of-losses',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each case with its treatment in the cost records.',
  heads: ['Case', 'Treatment'],
  pairs: [
    ['Normal waste without any value', 'Good units bear the cost, and there is nothing to credit'],
    ['Normal scrap that can be sold', 'Good units bear the cost, less the sale money'],
    ['Scrap from one job used on another', 'First job credited and second charged by a transfer note'],
    ['Abnormal spoilage sold as seconds', 'Cost less sale money goes to the Costing Profit and Loss Account'],
    ['Repair of the usual number of defectives', 'Extra cost is added to the cost of good output'],
    ['Repair of defectives caused by a careless setting', 'Extra cost goes to the Costing Profit and Loss Account'],
    ['Defectives caused by one customer’s special demand', 'Extra cost is charged to that customer’s job'],
  ],
  hints: ['Ask two things: was it normal, and does it bring in money?'],
});

const LOSS_FACTS: Fact[] = [
  fact('Waste has no value, while scrap brings in a little.', 'Scrap has no value, while waste brings in a little.', 'This is the main difference between the two.'),
  fact('Defective units can be repaired; spoiled units cannot.', 'Spoiled units can be repaired; defective units cannot.', 'If repair is possible, the unit is a defective.'),
  fact('Spoilage loses labour and overheads as well as material.', 'Spoilage loses material but no labour or overheads.', 'The unit was worked on up to the point where it was spoiled.'),
  fact('Normal spoilage is part of the cost of the good units.', 'Normal spoilage is written off in the Costing Profit and Loss Account.', 'It cannot be avoided, so the good units bear it.'),
  fact('Abnormal scrap leaves the cost of production.', 'Abnormal scrap stays in the cost of production.', 'It is a loss, less what the scrap can be sold for.'),
  fact('Control of scrap begins with the design of the product.', 'Control of scrap begins when the scrap is sold.', 'Shape and size decide how much of a sheet is left over.'),
  fact('If a job’s own demands cause spoilage, that job bears it.', 'If a job’s own demands cause spoilage, all jobs share it.', 'The cost goes to the job that brought it about.'),
  fact('Money from normal scrap lowers the cost of good output.', 'Money from normal scrap is shown as the main income of the period.', 'It is credited to the cost of what was made.'),
  fact('A report of spoiled work should name its cause.', 'A report of spoiled work needs only its value.', 'Without the cause, nobody can prevent it next time.'),
];
const threeLosses = statementsTemplate({
  id: 'C08.three-statements-losses', conceptId: 'c7', difficulty: 'complex', about: 'waste, scrap, spoilage and defectives', facts: LOSS_FACTS,
  hints: ['Normal or abnormal? Repairable or not? With a value or without?'],
});

export const wordTemplates: Template[] = [
  ...[inOrOut, trueCost, trueFifo, threeAverage, whichMethod, trend, threeMethods, difference, trueChecks, whichStock, trueSlow, kind, matchTreatment, threeLosses].map((t) => twoMarks(t)),
  tfAverage,
  tfSlow,
];
