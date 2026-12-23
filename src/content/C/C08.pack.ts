/**
 * C08 Material: issue prices, stock checks and losses: the topic pack. What bought material costs, pricing issues by
 * FIFO, the weighted average and other methods, returns and stock checks, slow and obsolete stock, and the treatment
 * of waste, scrap, spoilage and defectives.
 */
import { storesLedger, type Movement } from '@/engine/costing/storesLedger';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C08';

const concepts: Concept[] = [
  { id: 'c1', title: 'What bought material costs', oneLiner: 'Net price plus everything needed to bring the goods in, less what comes back; normal loss on the way is borne by what arrives.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'First in, first out', oneLiner: 'Issues take the price of the oldest lot in stock, so closing stock carries the latest prices.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Weighted average', oneLiner: 'Value in stock ÷ quantity in stock, worked out again after every receipt.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Other methods and rising prices', oneLiner: 'Specific, standard and other prices each suit a case, and the choice of method moves cost and profit when prices move.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Returns, shortages and stock checks', oneLiner: 'A count tests the record; each difference is explained, and then corrected, borne by output or written off.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Slow, idle and obsolete stock', oneLiner: 'Turnover shows which goods hardly move; those without a use are sold and the loss is written off.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Waste, scrap, spoilage, defectives', oneLiner: 'Each is a different kind of loss; good output bears the normal part, and the abnormal part is written off.', links: ['c1', 'c6'] },
];

/** Linseed oil at a paint maker in June: litres and rupees. */
export const OIL: Movement[] = [
  { kind: 'in', qty: 200, rate: 50 },
  { kind: 'in', qty: 300, rate: 60 },
  { kind: 'out', qty: 350 },
  { kind: 'in', qty: 150, rate: 70 },
  { kind: 'out', qty: 200 },
];
export const FIFO = storesLedger('fifo', OIL);
export const AVERAGE = storesLedger('average', OIL);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const at = <X>(xs: readonly X[], k: number): X => xs[k] as X;
const lots = (ls: readonly { qty: number; rate: number }[]) => ls.map((l) => `${l.qty} × ${r(l.rate)}`).join(' + ');
const DAYS = ['1 June, opening stock', '5 June, received', '12 June, issued', '18 June, received', '25 June, issued'];
const issued = (ledger: typeof FIFO) => at(ledger, 2).amount + at(ledger, 4).amount;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the example above, suppose 40 litres more had been issued on 25 June. Under FIFO, at what price would they go out?',
    hints: ['Which lot is left in stock at the end?'],
    working: 'After the issue of 25 June only oil from the lot of 18 June is left.',
    explanation: '₹ 70. The older lots are used up, so the next litres come from the lot of 18 June.',
    choices: [
      ['₹ 60 a litre', 'Went back to the lot of 5 June.', 'The last 150 litres of that lot went out in the issue of 25 June.', 'key'],
      ['₹ 63 a litre', 'Used the weighted average price.', 'FIFO keeps the price of each lot.'],
      '₹ 70 a litre',
      ['₹ 50 a litre', 'Used the opening price.', 'The opening stock was gone on 12 June.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A tailor spoils 3 shirts in every 100, as is normal in this work. In May a wrong pattern spoiled 40 shirts out of 500. How many are written off as abnormal?',
    hints: ['How many spoiled shirts were to be expected?'],
    working: 'Normal: 3% of 500 = 15. Abnormal: 40 − 15 = 25.',
    explanation: '25 shirts. The other 15 are normal, and the good shirts bear their cost.',
    choices: [
      ['40 shirts', 'Wrote off all the spoiled shirts.', '15 of them are normal for a lot of 500.', 'key'],
      ['15 shirts', 'Took the normal part.', 'That part stays in the cost of the good shirts.'],
      ['37 shirts', 'Took off 3 shirts and not 3%.', 'The normal rate is 3 in every 100, so 15 in 500.'],
      '25 shirts',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What does a litre of oil cost?**',
      'Kosi Paints buys linseed oil. The bill shows a price, but the cost in the stores ledger is more than that. **Material cost is the net price plus all that is needed to bring the goods in.** From the price come off the trade discount, any rebate or subsidy, and any tax for which the firm gets credit. Freight, insurance on the way, and taxes and duties without credit are added.',
      '',
      'Some oil always leaks on the way. This **normal loss** is borne by what arrives, less anything recovered. If 1,000 litres cost ₹ 47,500 and 5% leaks as usual, the cost is ₹ 47,500 ÷ 950 = ₹ 50 a litre. An **abnormal loss**, as when a tanker overturns, is kept out of material cost and written off.',
      '',
      'Goods bought in foreign money are taken at the rate on the day of purchase. A later gain or loss on payment belongs to finance.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'In the cost of material, or out of it?',
      head: ['Item', 'Treatment', 'Reason'],
      rows: [
        ['Freight, insurance on the way, buying commission', 'Add', 'Needed to bring the goods in'],
        ['Customs duty or tax without credit', 'Add', 'The firm bears it in the end'],
        ['GST with full credit', 'Leave out', 'The credit gives the money back'],
        ['Trade discount, quantity rebate, subsidy', 'Take off', 'They lower the price'],
        ['Interest, loss on the exchange rate after purchase', 'Leave out', 'The price of money, not of material'],
        ['Charges for late unloading, penalties, abnormal loss', 'Leave out', 'They come from delay, fault or accident'],
        ['Parts made in the firm’s own shop', 'Cost of production', 'Material, wages, direct expenses and production overheads, with no profit, interest or selling cost'],
        ['Work done on the firm’s material by an outsider', 'Add', 'The material is ready only after this work'],
        ['Large spares that serve for years', 'Treat as plant', 'They are depreciated. Other spares are stock until used'],
        ['Primary packing, such as the tin around the paint', 'Direct material', 'The product cannot be kept without it'],
        ['Secondary packing, such as a crate for the lorry', 'Distribution cost', 'Needed only for delivery'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: one month of oil, two sets of prices',
    md: [
      'In June Kosi Paints starts with 200 litres at ₹ 50. It receives 300 litres at ₹ 60 and later 150 litres at ₹ 70. It issues 350 litres and then 200 litres. The oil in the tank is all alike. What do the issues cost?',
      '',
      `**First in, first out (FIFO)** uses up the oldest lot first. The first issue takes ${lots(at(FIFO, 2).moved)}. The second takes ${lots(at(FIFO, 4).moved)}. What stays is the newest oil, ${lots(at(FIFO, 4).balance)}.`,
      '',
      `**Weighted average** mixes all the oil in hand: value ÷ quantity. After 5 June it is ${r(28000)} ÷ 500 = ${r(56)}. The issue leaves 150 litres at ${r(56)}. The next receipt gives (${r(8400)} + ${r(10500)}) ÷ 300 = ${r(63)}. An issue never changes the average; only a receipt at another price does. (Some firms work out one average at the end of each month: value of opening stock and all receipts ÷ their quantity. All issues of the month then take it. Follow the question.)`,
      '',
      `Check the total. FIFO: issues ${r(issued(FIFO))} + stock ${r(at(FIFO, 4).balanceValue)} = ${r(38500)}. Weighted average: ${r(issued(AVERAGE))} + ${r(at(AVERAGE, 4).balanceValue)} = ${r(38500)}. **The method only divides the same cost in another way.**`,
    ].join('\n'),
    table: {
      head: ['Date', 'Litres', 'FIFO: amount', 'FIFO: stock left', 'Average: rate', 'Average: amount', 'Average: stock left'],
      rows: OIL.map((m, k) => [at(DAYS, k), String(m.qty), r(at(FIFO, k).amount), r(at(FIFO, k).balanceValue), r(at(at(AVERAGE, k).balance, 0).rate), r(at(AVERAGE, k).amount), r(at(AVERAGE, k).balanceValue)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Other ways to price an issue',
      head: ['Method', 'Price of an issue', 'When it fits, and its weak point'],
      rows: [
        ['Specific price', 'The price paid for those very goods', 'Costly goods bought for one job. Useless for goods that look alike'],
        ['Last in, first out (LIFO)', 'The newest lot first', 'Jobs bear prices near today’s, but the stock value grows old. For cost records only'],
        ['Simple average', 'Sum of the prices ÷ number of prices', 'Quick, but it forgets the quantities, so the stock value can go wrong'],
        ['Moving average', 'Average of the monthly averages of, say, the last three months', 'Smooths odd months. Each new month pushes out the oldest one'],
        ['Standard price', 'A price fixed in advance', 'Shows how well the buyers did. The gap to the price paid is shown apart. By the cost standard this price variance is still part of material cost, except for an abnormal part'],
        ['Replacement price', 'Today’s market price', 'Useful for quotations. Differs from the cost paid'],
        ['Realisable price', 'What the goods would fetch if sold today', 'Shows the value given up. Seldom used, as it is not a cost'],
        ['Inflated price', 'Cost ÷ share that can be issued', 'Recovers a normal loss in store: ₹ 90 ÷ 0.9 = ₹ 100'],
        ['Base stock', 'A fixed quantity stays at its old price, the rest by another method', 'Goods that must always fill a tank or a line. Little used'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does the method matter when the oil is all alike?**',
      'Because prices move. When they **rise**, FIFO charges jobs with older, lower prices. Cost is lower, and profit and closing stock are higher. LIFO does the reverse, and the average lies between. When prices **fall**, everything turns round. When prices stand still, all three agree. So choose one method and keep to it, or two periods cannot be compared.',
      '',
      '**And why is LIFO only for cost records?** The cost standard on material (CAS 6) names FIFO, LIFO and the weighted average as ways to price issues. But the accounting standards on inventories do not allow LIFO, because old prices left in stock would say little about its value. A firm that uses it in its cost records needs a second working for its financial statements. In practice, FIFO and the weighted average do for both.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'When the count and the record do not agree',
    steps: [
      { title: 'Look for a slip on paper', md: 'An issue not entered, a receipt entered twice, two digits exchanged, or goods on the card of another item. If the goods are right, only the record is corrected.' },
      { title: 'Deal with returns', md: 'Goods that a job sends back come in at the price at which they were issued, and the job is credited. Under FIFO, state where they stand in the order of issue. Goods sent back to a supplier go out at the price of their own receipt.' },
      { title: 'Take out the normal loss', md: 'Drying, handling and cutting small lots from large ones always cost a little. Output bears this, through an inflated issue price or as an overhead.' },
      { title: 'Write off the rest', md: 'Theft, fire, rain and carelessness are **abnormal**. The goods are taken off the ledger at the issue price of the day, and the loss, less any insurance or sale money, goes to the Costing Profit and Loss Account.' },
      { title: 'Look at what does not move', md: 'Work out material used ÷ average stock for each item. As a common guide, 1 to 3 times a year is **slow-moving** and less than once is **non-moving**. Idle goods with a future use may stay. **Obsolete** goods have lost their use: sell them soon and write off the loss. In the financial statements such stock is shown at what it can bring in, if that is less than cost. A fall in the value of material that will still be used in production is left out of the cost records.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Four kinds of loss in the workshop',
      head: ['Kind', 'What it is', 'Normal', 'Abnormal'],
      rows: [
        ['Waste', 'Material lost or without value, such as vapour or dust', 'Good output bears it', 'Its cost is written off'],
        ['Scrap', 'Left-over material with a small value, such as turnings', 'Sale money lowers the cost of good output', 'Its cost, less sale money, is written off'],
        ['Spoilage', 'Units damaged beyond repair', 'Good units bear the cost, less sale money', 'Cost up to that point, less sale money, is written off'],
        ['Defectives', 'Units that can be put right', 'Cost of repair is added to the output or to overheads', 'Cost of repair is written off'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do good units pay for the bad ones?**',
      'If 100 pieces have to be started to get 95 good ones, then the cost of 100 is what 95 good pieces really take. That is a **normal** loss: it would come back next month, however careful everyone was. An **abnormal** loss tells nothing about what the product costs. It is put where the managers will see it, in the Costing Profit and Loss Account. If one customer’s special demand causes the loss, that job bears it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What makes up the cost of bought material?', 'Net price after trade discount + freight, insurance and other costs of bringing it in + duties and taxes without credit − rebates and subsidies.', '₹ 90 net + ₹ 6 freight + ₹ 1 insurance = ₹ 97.', 'Adding GST for which the firm gets credit.'),
  card('c1', 'Normal loss on the way', 'Divide the cost, less anything recovered, by the quantity that normally arrives.', '₹ 47,500 ÷ 950 litres = ₹ 50.', 'Dividing by the quantity bought.'),
  card('c1', 'Abnormal loss on the way', 'Value it at the normal cost per unit, take off the insurance money, and charge the rest to the Costing Profit and Loss Account.', '60 litres × ₹ 50 − ₹ 1,000 = ₹ 2,000.', 'Letting the goods that arrived bear it.'),
  card('c1', 'Which exchange rate fixes the cost of imported material?', 'The rate on the day of purchase. A later change is a finance matter.', '$ 1,000 bought at ₹ 85 and paid at ₹ 88: cost ₹ 85,000.', 'Using the rate on the day of payment.'),
  card('c1', 'Primary and secondary packing', 'Primary packing holds the product itself and is a direct material. Secondary packing is needed for delivery and is a distribution cost.', 'Tin of paint: primary. Crate of twelve tins: secondary.', 'Charging both to production.'),
  card('c2', 'First in, first out (FIFO)', 'Issues are priced from the oldest lot. Closing stock is at the latest prices.', '200 × ₹ 50, then 150 × ₹ 60.', 'Pricing the whole issue at one rate when it runs over two lots.'),
  card('c2', 'FIFO when prices rise', 'Lower cost of issues, higher profit and higher closing stock than under the other methods.', `Oil: issues ${r(issued(FIFO))} against ${r(issued(AVERAGE))} by the average.`, 'Thinking that FIFO always gives the higher cost.'),
  card('c3', 'Weighted average rate', 'Value in stock ÷ quantity in stock, after each receipt.', '(₹ 8,400 + ₹ 10,500) ÷ 300 = ₹ 63.', 'Taking the simple average of the two prices.'),
  card('c3', 'What changes the weighted average rate?', 'A receipt at another price. Issues and shortages leave it as it was.', 'Issue 350 of 500 litres at ₹ 56: the other 150 stay at ₹ 56.', 'Working out a new rate after an issue.'),
  card('c4', 'Where may LIFO be used?', 'In cost records, where the cost standard names it. Accounting standards do not allow it for stock in the financial statements.', 'Cost records by LIFO need a second working for the balance sheet.', 'Using it for the balance sheet.'),
  card('c4', 'Standard price', 'A price fixed in advance for a period. The gap to the price paid is shown in a separate account.', 'Standard ₹ 60, paid ₹ 63: ₹ 3 a unit shown apart.', 'Hiding the gap in the cost of the jobs.'),
  card('c4', 'Moving simple average of three months', 'Add the simple averages of the three months before the month of issue and divide by 3. Next month the oldest one drops out.', 'February ₹ 50, March ₹ 53, April ₹ 56: issues of May at ₹ 53.', 'Going on adding months, so that the average never moves.'),
  card('c4', 'Inflated price', 'Cost per unit ÷ share of the goods that can be issued. It recovers a normal loss in store.', '₹ 90 ÷ 0.9 = ₹ 100.', 'Adding 10% to ₹ 90, which gives ₹ 99.'),
  card('c5', 'Goods returned to store by a job', 'They come in at the price at which they were issued, and the job is credited.', '20 kg issued at ₹ 50 come back at ₹ 50.', 'Taking them in at the latest price.'),
  card('c5', 'A shortage found in a count', 'Correct slips in the record first. Then split the rest: output bears the normal part, and the abnormal part is written off.', '90 kg missing, 60 kg normal: write off 30 kg.', 'Writing off the whole shortage.'),
  card('c6', 'Slow-moving, non-moving or obsolete?', 'Slow-moving: drawn seldom for the stock held. Non-moving: not drawn, but still of use. Obsolete: no use left.', 'Spares of a running machine: non-moving. Spares of a scrapped one: obsolete.', 'Selling idle goods that will be needed again.'),
  card('c6', 'Loss on selling obsolete stock', 'Value in the ledger − (sale money − cost of selling). It goes to the Costing Profit and Loss Account.', '₹ 10,000 − (₹ 3,000 − ₹ 400) = ₹ 7,400.', 'Adding the loss to the jobs of the month.'),
  card('c7', 'Waste or scrap?', 'Waste has no value. Scrap brings in a little.', 'Fumes: waste. Brass turnings: scrap.', 'Calling every loss scrap.'),
  card('c7', 'Spoiled or defective?', 'A defective unit can be put right at an extra cost. A spoiled one cannot.', 'Poor paint: defective. Cracked glass: spoiled.', 'Counting repaired units as lost output.'),
  card('c7', 'Normal and abnormal scrap', 'Sale money of normal scrap lowers the cost of good output. Abnormal scrap leaves that cost, and its loss is written off.', '50 kg normal at ₹ 20: ₹ 1,000 off the job.', 'Taking normal scrap off at the price paid for the metal.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A small workshop buys the same steel as a large factory, at the same price and with the same GST. The factory gets full credit for the tax. The workshop is not registered and gets none. How do their material costs compare?',
    hints: ['Who bears the tax in the end?'],
    working: 'Factory: the tax comes back, so cost is the price alone. Workshop: the tax stays with it, so cost is price plus tax.',
    explanation: 'The workshop’s cost is higher by the tax. The same tax is a cost for one firm and none for the other.',
    choices: [
      ['Both the same, as the bills are the same', 'Compared the bills and not what each firm bears.', 'The factory gets the tax back as a credit. The workshop does not.', 'key'],
      'The workshop’s is higher by the tax',
      ['The factory’s is higher by the tax', 'Turned the credit round.', 'A credit takes the tax out of the factory’s cost.'],
      ['Both the same, as tax is never part of cost', 'Left out a tax that the workshop has to bear.', 'Tax without credit is part of what the goods cost.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'On 3 March Job 7 and Job 8 each drew 100 kg of the same wire. Under FIFO, Job 7 was charged ₹ 8,000 and Job 8 ₹ 8,600. What explains this?',
    hints: ['What was left of the old lot after Job 7?'],
    working: 'Job 7 took wire from an older lot at ₹ 80. Job 8 reached into the next lot, which had cost more.',
    explanation: 'Job 7 used up cheaper, older wire, and Job 8 was priced wholly or partly from the next lot. This is a known weakness of FIFO.',
    choices: [
      ['One charge is wrong, as like issues cost the same', 'Expected one price for one day.', 'FIFO prices each issue from the lots left at that moment.', 'key'],
      ['Job 8 used more wire than it was meant to', 'Looked for a difference in quantity.', 'Both drew 100 kg. Only the price differs.'],
      ['The weighted average rate rose between the two issues', 'Applied another method.', 'FIFO uses no average, and an issue would not change one.'],
      'Job 8 was priced from a later, dearer lot',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Prices rose all through the year. A firm changes from FIFO to the weighted average for this year’s issues. The quantities are the same as before. What happens to this year’s profit in the cost records?',
    conventions: ['Opening stock is the same under both methods.'],
    hints: ['Which method leaves the dearest goods in stock?'],
    working: 'FIFO leaves the latest, highest prices in stock. The average mixes in older, lower prices, so stock is lower and the cost of issues higher.',
    explanation: 'Closing stock is lower under the average, so more cost goes to the jobs and profit falls.',
    choices: [
      ['It rises, as an average is lower than the latest price', 'Applied the average to the issues and forgot that FIFO charges the oldest prices.', 'FIFO issues are the cheapest when prices rise, so the average charges more.', 'key'],
      'It falls, as more of the cost goes to the jobs',
      ['It stays the same, as the total cost is the same', 'Stopped at the total.', 'The total is divided in another way: less in stock and more in issues.'],
      ['It falls, as closing stock is valued higher', 'Got the result with the reason turned round.', 'A higher closing stock would raise profit. Here the stock is valued lower.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A count finds 18 kg of dye fewer than the ledger shows. The storekeeper finds that a job returned 5 kg, which nobody entered. How much is really missing?',
    hints: ['Does the return make the ledger balance too high or too low?'],
    working: 'With the return entered, the ledger would show 5 kg more. The gap to the count is then 18 + 5 = 23 kg.',
    explanation: '23 kg. The returned dye is in the store, so the ledger should have shown 5 kg more to begin with.',
    choices: [
      ['13 kg', 'Took the return off the shortage.', 'The return raises what the ledger should show, so the gap grows.', 'key'],
      ['18 kg', 'Left the return out.', 'The ledger has to be put right before it is compared with the count.'],
      '23 kg',
      ['5 kg', 'Took the return for the shortage.', 'The returned goods are in the store.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A mill holds two idle items. Item M: spare rollers for a press that runs every day. Item N: labels for a brand dropped last year. Neither has been drawn for two years. What should be done?',
    hints: ['Which of the two could still be used?'],
    working: 'M is non-moving but may be needed when a roller breaks. N has no use left in the firm.',
    explanation: 'Keep M, perhaps in a smaller quantity, and get rid of N now. Two items can stand equally still and need different treatment.',
    choices: [
      ['Sell both, as neither has moved in two years', 'Judged by movement alone.', 'The press still runs, so its spare rollers may stop a long breakdown.', 'key'],
      ['Keep both until the end of the third year', 'Waited where waiting has no purpose.', 'The labels can never be used again, and storing them costs money.'],
      ['Sell M and keep N, as rollers fetch more', 'Looked only at the price they bring.', 'The rollers may be needed. The labels cannot be.'],
      'Keep M for the press, and sell or scrap N',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A furniture maker repairs 12 chairs with loose legs, which is about the usual number, and sells them with the others at the full price. Where does the cost of the repair go?',
    hints: ['Were the chairs lost? Was the number unusual?'],
    working: 'The chairs could be put right, so they are defectives. The number is normal, so output bears the cost.',
    explanation: 'It is part of the cost of the good chairs, directly or through overheads. The 12 chairs are good output too.',
    choices: [
      ['Written off in the Costing Profit and Loss Account', 'Treated a normal cost as an abnormal one.', 'Only repairs beyond the usual are written off.', 'key'],
      'Into the cost of the good chairs',
      ['Taken off the sales of the 12 chairs', 'Mixed up cost and income.', 'The chairs sold at the full price. Repair is a cost of making them.'],
      ['Shown as spoilage, with 12 chairs lost', 'Took repaired chairs for lost ones.', 'They were put right and sold.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one tank of oil, many prices'),
  cardsLevel(T, 2, 'Cards: prices, checks and losses'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C08.in-or-out-of-material-cost', 'C08.which-pricing-method', 'C08.kind-of-slow-stock', 'C08.waste-scrap-spoilage-defective', 'C08.true-first-in-first-out', 'C08.tf-weighted-average'],
    handwrittenIds: hwIds(T, 6),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['C08.imported-material', 'C08.fifo-issue-value', 'C08.weighted-average-rate', 'C08.simple-average-price', 'C08.stock-record-put-right', 'C08.material-cost-after-scrap'],
  }),
  questionLevel(T, 5, 'guided', 'Cost of a purchase and issue prices', 8, 0.7, {
    templateIds: ['C08.landed-cost-per-unit', 'C08.rate-after-normal-loss-in-transit', 'C08.fifo-closing-stock', 'C08.lifo-issue-in-cost-records', 'C08.moving-average-price', 'C08.inflated-price'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Methods, checks and returns', 10, 0.7, {
    templateIds: ['C08.true-material-cost', 'C08.method-when-prices-move', 'C08.treatment-of-stock-difference', 'C08.abnormal-part-of-a-shortage', 'C08.true-stock-checks'],
    handwrittenIds: hwIds(T, 2, 3, 4),
  }),
  questionLevel(T, 7, 'medium', 'Slow stock and losses', 10, 0.7, {
    templateIds: ['C08.slowest-moving-item', 'C08.loss-on-obsolete-stock', 'C08.true-slow-stock', 'C08.tf-slow-stock', 'C08.match-treatment-of-losses'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Trade discount', definition: 'A cut in the list price that a seller gives a buyer in the trade; it lowers material cost.' },
  { term: 'Normal loss in transit', definition: 'A loss on the way that is to be expected; the goods that arrive bear its cost.' },
  { term: 'Demurrage', definition: 'A charge for keeping a carrier waiting beyond the time allowed; it is kept out of material cost.' },
  { term: 'First in, first out (FIFO)', definition: 'A method that prices issues from the oldest lot in stock.' },
  { term: 'Weighted average price', definition: 'Value in stock divided by quantity in stock, worked out after each receipt.' },
  { term: 'Last in, first out (LIFO)', definition: 'A method that prices issues from the newest lot; not allowed for stock in the financial statements.' },
  { term: 'Standard price', definition: 'An issue price fixed in advance for a period.' },
  { term: 'Inflated price', definition: 'An issue price raised so that a normal loss in store is recovered.' },
  { term: 'Physical verification', definition: 'Counting, weighing or measuring the goods to test the stock record.' },
  { term: 'Non-moving stock', definition: 'Goods that have not been drawn for a long time but could still be used.' },
  { term: 'Obsolete stock', definition: 'Goods that have lost their use, for example through a new design.' },
  { term: 'Waste', definition: 'Material that is lost in the work or has no value.' },
  { term: 'Scrap', definition: 'Left-over material that can be sold or used for a small value.' },
  { term: 'Spoilage', definition: 'Units so damaged that they cannot be put right.' },
  { term: 'Defectives', definition: 'Units below standard that can be put right with extra work.' },
  { term: 'Costing Profit and Loss Account', definition: 'The account that takes abnormal losses, so that they stay out of the cost of output.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M2',
    unitTitle: 'Cost ascertainment: elements of cost',
    title: 'Material: issue prices, stock checks and losses',
    summary:
      'What bought and imported material costs, with losses on the way; pricing issues by first in, first out, the weighted average and other methods, and their effect when prices move; returns, shortages and physical verification; slow-moving, non-moving and obsolete stock; waste, scrap, spoilage and defectives, normal and abnormal.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
