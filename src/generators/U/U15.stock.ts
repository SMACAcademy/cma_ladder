/** U15 templates, first part: assertions (c1), attending the count under SA 501 (c2), whose stock and cut-off (c3), and its value (c4). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

const K = 10_000;

// ---------------------------------------------------------------- c1

export const ASSERTIONS = {
  exists: { label: 'Existence', means: 'Existence asks whether the item shown in the balance sheet is really there.' },
  rights: { label: 'Rights and obligations', means: 'Rights and obligations asks whether the item belongs to the client.' },
  complete: { label: 'Completeness', means: 'Completeness asks whether something has been left out.' },
  value: { label: 'Valuation', means: 'Valuation asks whether the amount is right.' },
  cutoff: { label: 'Cut-off', means: 'Cut-off asks whether a transaction is recorded in the right year.' },
} as const;

const SAYS: Fact[] = [
  fact('A test that starts from the books and looks for the goods in the store tests existence.', 'A test that starts from the books and looks for the goods in the store tests completeness.', 'What is in the books has to be found in the store. If it is not there, it does not exist.'),
  fact('A test that starts from goods in the store and looks for them on the count sheets tests completeness.', 'A test that starts from goods in the store and looks for them on the count sheets tests rights.', 'What is in the store must also be on the list. If it is not, something was left out.'),
  fact('Goods can exist in the store of a client without belonging to the client.', 'Goods that exist in the store of a client always belong to the client.', 'They may be held for a customer or on consignment. So existence and rights are two different tests.'),
  fact('A count of goods proves their quantity, and the value needs further tests.', 'A count of goods proves their quantity and also their value.', 'Cost is tested with invoices and records, and net realisable value with later sales.'),
  fact('An assertion is a claim that the management makes by putting an item into the accounts.', 'An assertion is a doubt that the auditor writes into the audit report.', 'By showing stock of ₹ 90 lakh the management claims that it is there, that it is owned, and that it is worth so much.'),
  fact('A title deed in the name of the client is evidence of rights over land.', 'A title deed in the name of the client is evidence of the right depreciation on land.', 'The deed shows the owner. It says nothing of depreciation.'),
  fact('Sales after the year end give evidence of net realisable value on the balance sheet date.', 'Sales after the year end tell nothing of value on the balance sheet date.', 'Prices reached in April show what the stock of 31 March could bring, unless the market has changed since.'),
  fact('A test of the last goods notes of the year and the first of the next year tests cut-off.', 'A test of the last goods notes of the year and the first of the next year tests ownership.', 'It shows whether receipts and dispatches were recorded in the right year.'),
];
const says = factTemplate({ id: 'U15.true-of-assertions', conceptId: 'c1', difficulty: 'easy', about: 'audit tests and assertions', facts: SAYS, hints: ['Ask what could be wrong if the test failed.'] });

const meanings = matchTemplate({
  id: 'U15.match-assertions',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each assertion about an asset with the question that it answers.',
  heads: ['Assertion', 'Question'],
  hints: ['Say the assertion as a full sentence: “The machine ...”'],
  pairs: [
    ['Existence', 'Is the asset really there on the balance sheet date?'],
    ['Rights and obligations', 'Does the asset belong to the client?'],
    ['Completeness', 'Has any asset been left out of the accounts?'],
    ['Valuation', 'Is it shown at the right amount?'],
    ['Cut-off', 'Was the purchase or sale recorded in the right year?'],
    ['Presentation and disclosure', 'Does it stand under the right heading, with the notes that are required?'],
  ],
});

const stockTest = classifyTemplate({
  id: 'U15.which-assertion-for-stock',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: ASSERTIONS,
  ask: 'Which assertion about inventory does this test mainly serve?',
  hints: ['Look at where the test starts and what it compares.'],
  items: [
    item('The auditor picks 40 items from the stock list and has each one shown in the store.', 'exists', 'complete', 'The test runs from the list to the goods.'),
    item('The auditor writes to a public warehouse to confirm the bales that it keeps for the client.', 'exists', 'value', 'The letter proves that goods which are not in the client’s own store are there.'),
    item('The auditor picks 40 items in the store and looks for each one on the count sheets.', 'complete', 'exists', 'The test runs from the goods to the list.'),
    item('The auditor checks that all numbered count sheets have been collected and included in the final list.', 'complete', 'cutoff', 'A missing sheet would mean stock that was left out.'),
    item('The auditor reads contracts with suppliers for goods that are held on consignment for others.', 'rights', 'exists', 'The goods are there, but may belong to someone else.'),
    item('The auditor checks purchase invoices to see that they are made out to the client.', 'rights', 'cutoff', 'The invoice shows who bought the goods.'),
    item('The auditor compares cost per unit with prices reached in April, less the cost of selling.', 'value', 'rights', 'Stock may not stand above what it will bring in.'),
    item('The auditor asks how the client finds slow-moving and damaged goods, and reviews the write-downs.', 'value', 'exists', 'Such goods are there, but may be worth less than their cost.'),
    item('The auditor tests how factory overheads were added to the cost of finished goods.', 'value', 'complete', 'The rate of overheads decides the amount.'),
    item('The auditor notes the number of the last goods received note on 31 March and compares it with the purchase records.', 'cutoff', 'complete', 'Receipts up to that number belong to the year, and later ones do not.'),
    item('The auditor compares dispatch notes of the last days of March with the dates of the sales invoices.', 'cutoff', 'value', 'Goods sent out in March are sales of March and no stock of 31 March.'),
  ],
});

// ---------------------------------------------------------------- c2

const COUNT: Fact[] = [
  fact('The management is responsible for counting the stock, and the auditor attends the count.', 'The auditor is responsible for counting the stock, and the management attends the count.', 'The stock and its records belong to the client. The auditor collects evidence.'),
  fact('The auditor attends the stock count when inventory is material, unless this is impracticable.', 'The auditor attends the stock count only when the management sends an invitation.', 'SA 501 asks for it, as nothing proves existence and condition better.'),
  fact('During the count the auditor makes test counts of some items.', 'During the count the auditor has to count each item once more.', 'Tests in both directions, from the list to the goods and back, show whether the count is reliable.'),
  fact('Before the count the auditor studies the instructions that the management has given to the counting teams.', 'Before the count the auditor tells the management which quantities the teams should find.', 'Good instructions name the teams, the areas, the tags and the treatment of damaged goods.'),
  fact('Goods should not move in the store during the count, or each movement has to be noted.', 'Goods should move freely in the store during the count, so that work can go on.', 'Moving goods can be counted twice or not at all.'),
  fact('If the count is made some days after the year end, the auditor tests the movements between the two dates.', 'If the count is made some days after the year end, it has no value for the audit.', 'With good records the quantity can be worked back to the balance sheet date.'),
  fact('Inconvenience or cost alone does not excuse an auditor from attending a count.', 'Inconvenience or cost alone excuses an auditor from attending a count.', 'Attendance is impracticable only in special cases, such as danger to the auditor.'),
  fact('For stock held by a third party the auditor asks for a confirmation, or inspects the goods.', 'For stock held by a third party the auditor relies on the stock list of the client.', 'SA 501 asks for evidence that does not come from the client alone.'),
];
const countTrue = factTemplate({ id: 'U15.true-of-the-count', conceptId: 'c2', difficulty: 'easy', about: 'the physical count of inventory', facts: COUNT, hints: ['Who owns the stock, and who needs evidence of it?'] });
const countTf = tfTemplate({ id: 'U15.tf-count', conceptId: 'c2', difficulty: 'easy', facts: COUNT, hints: ['Keep the duty of the management apart from the work of the auditor.'] });
const countStatements = statementsTemplate({ id: 'U15.statements-on-the-count', conceptId: 'c2', difficulty: 'complex', about: 'the count of inventory and SA 501', facts: COUNT, hints: ['Deal with the statements one at a time.'] });

const ATTEND: Scene[] = [
  scene('While attending a count, an auditor sees that two teams put no mark on the shelves they have finished. What is the danger?', 'Goods may be counted twice or left out', 'Tags or marks show what has been counted. Without them neither completeness nor existence is safe.', ['Goods may be sold below their cost price', 'Thought of valuation.', 'Marks on shelves have nothing to do with prices.'], ['Goods may belong to a supplier or agent', 'Thought of rights.', 'A mark does not show the owner.'], ['Goods may be booked in the wrong year', 'Thought of cut-off.', 'That is tested with goods notes.']),
  scene('In a corner of the store the auditor finds dusty boxes. The count sheet says “good condition”. What should the auditor do?', 'Note them and follow up on a write-down', 'A count also gives evidence of condition. Old or damaged goods may be worth less than their cost.', ['Leave them, as a count is only about quantity', 'Overlooked the condition of the goods.', 'SA 501 speaks of existence and condition.'], ['Have them removed from the count sheet at once', 'Took old goods for goods that do not exist.', 'They are there. Their value is in doubt.'], ['Buy one of the boxes to find out its price', 'Chose an odd test.', 'Later sales and price lists give the evidence.']),
  scene('Heavy floods keep the auditor from reaching a warehouse on 31 March. A count can be attended on 9 April. What does SA 501 suggest?', 'To attend on 9 April, with tests of the days between', 'If the planned date falls through for a reason nobody foresaw, another date is chosen, with tests of the transactions in between.', ['To disclaim an opinion, as the date has passed', 'Gave up too early.', 'The evidence can still be had.'], ['To take the figures of the client without any test', 'Accepted a claim without evidence.', 'Stock is material and needs proof.'], ['To take the stock of last year in its place', 'Used a figure of another date.', 'Stock changes from day to day.']),
  scene('A client keeps gold ornaments. The counting team weighs them but does not test the purity. What should the auditor consider?', 'Using the work of an expert on purity and value', 'Gold differs from gilded metal in a way that an accountant cannot see. SA 620 deals with the work of an auditor’s expert.', ['Relying on the weight, as gold is always gold', 'Took the metal for granted.', 'The same weight can have very different values.'], ['Leaving gold out of the accounts of the client', 'Removed an asset that may be there.', 'Its value has to be proved.'], ['Asking the shop assistants for their opinion', 'Asked people who are not independent.', 'An expert with skill and distance is needed.']),
  scene('A company counts a part of its stock every week, so that each item is counted three times a year, and corrects its records each time. May the auditor accept this in place of one count at the year end?', 'Yes, if records and counts prove to be reliable', 'With a sound perpetual system, continuous counts can give the evidence. The auditor attends some of them and tests the records up to the year end.', ['No, as SA 501 allows a count on the last day only', 'Read too much into the Standard.', 'Other dates are possible, with further tests.'], ['Yes, and the auditor need not attend any count', 'Stopped testing.', 'Attendance is still needed if the stock is material.'], ['No, as an item may be counted only once in a year', 'Invented a rule.', 'More counts mean better records.']),
  scene('One-third of the stock of a material amount lies with a job worker in another state. How can the auditor obtain evidence of it?', 'By a confirmation from the job worker, or by an inspection there', 'SA 501 names both ways. If the job worker’s honesty is in doubt, an inspection or further tests are needed.', ['By adding the goods to the count in the client’s store', 'Counted goods that are not there.', 'They lie in another state.'], ['By leaving the goods out, since the client does not hold them', 'Took possession for ownership.', 'They still belong to the client.'], ['By a letter of the client’s own store manager', 'Asked inside the client.', 'Evidence from the holder of the goods is stronger.']),
  scene('The stock of a company is material. The management refuses to let the auditor attend the count, and no other test works. What is the effect on the report?', 'A qualified opinion or a disclaimer, by the weight of the matter', 'The scope is limited by the management. SA 705 decides by materiality and spread.', ['No effect, as counting is the task of the management', 'Mixed up the count and the audit.', 'Evidence of a material item is missing.'], ['An adverse opinion, as the stock must be wrong', 'Took missing evidence for an error.', 'Nobody knows whether the stock is wrong.'], ['An emphasis of matter that points to the stock', 'Used a paragraph for missing evidence.', 'It is only for matters that are properly shown and proved.']),
  scene('Two days after the count, the auditor compares the final stock list with own notes of the test counts. Why?', 'To see that the list still holds the counted figures', 'A good count is of no use if figures are changed afterwards. SA 501 asks for tests of the final records.', ['To find out who of the counters worked fastest', 'Tested the people.', 'The list is what enters the accounts.'], ['To work out the rate of depreciation for the goods', 'Took stock for a machine.', 'Stock is not depreciated.'], ['To give the client a second count sheet for its files', 'Did it as a service.', 'The purpose is evidence for the audit.']),
  scene('During the count, lorries go on loading goods for customers from the same halls. What should the auditor ask for?', 'That movements stop, or are recorded and kept apart', 'Otherwise goods can be counted and also sold, or be missed by the count and by the sales.', ['That the lorries are counted as a part of the stock', 'Counted the wrong thing.', 'The goods matter, and not the lorries.'], ['That the count is made by the drivers of the lorries', 'Gave the count to people who move the goods.', 'Those who count should not handle the goods.'], ['That all sales of the day are cancelled afterwards', 'Undid real sales.', 'It is enough to know what left, and when.']),
  scene('An auditor picks lines from the count sheet and finds the goods on the shelves. Then the auditor picks goods on the shelves and looks for them in the sheet. What is the second step for?', 'To find goods that are missing from the sheet', 'From sheet to shelf tests existence. From shelf to sheet tests completeness.', ['To find goods in the sheet that do not exist', 'Exchanged the two directions.', 'This is what the first step shows.'], ['To find goods whose price is above the market', 'Thought of valuation.', 'Neither step looks at prices.'], ['To find goods that customers have sent back', 'Thought of returns.', 'The shelf does not show where goods came from.']),
  scene('Two hundred sealed drums stand in a chemical store. The team counts them by their labels. What should the auditor do?', 'Have some drums opened or weighed', 'A label shows what should be inside. Empty drums, or drums filled with water, have been used to deceive auditors.', ['Accept the labels, as the drums are sealed', 'Trusted a label.', 'A seal can be put on an empty drum as well.'], ['Count the drums a second time from the other side', 'Repeated the wrong test.', 'The number of drums is not in doubt.'], ['Leave the drums out of the stock altogether', 'Removed an asset without a reason.', 'The content can be tested.']),
  scene('An auditor is appointed in June and audits the company for the first time. Nobody from the firm saw the opening stock being counted. What does SA 510 suggest?', 'The last auditor’s papers, or tests back from a later count', 'Opening stock decides the profit of the year as much as closing stock. Tests of gross profit can support it too.', ['No test, as opening stock belongs to last year', 'Overlooked its effect.', 'It is a part of the cost of sales of this year.'], ['A new count of the goods as they were a year ago', 'Asked for the impossible.', 'Most of these goods have been sold.'], ['A letter in which the directors promise the amount', 'Relied on the client’s word alone.', 'A promise is weak evidence for a material figure.']),
];
const attend = sceneTemplate({ id: 'U15.attending-the-count', conceptId: 'c2', difficulty: 'medium', scenes: ATTEND, hints: ['What could go wrong with the stock figure here?'] });

const COUNTED = 'Stock at cost, counted on 8 April 2026';
const IN = 'Goods received from 1 to 8 April, at cost';
const OUT = 'Goods sent to customers from 1 to 8 April, at selling price';
const BACK = 'Goods returned by customers from 1 to 8 April, at selling price';
const MARGIN = 'Gross profit, as a percentage of selling price';
const rolled = figureTemplate({
  id: 'U15.stock-worked-back',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25, 30, 40]);
    const [count, buy, sell, ret] = [rng.int(180, 420) * K, rng.int(20, 70) * K, rng.int(10, 32) * 2 * K, rng.int(1, 6) * 2 * K] as [number, number, number, number];
    const cost = (x: number) => (x * (100 - pct)) / 100;
    const answer = count - buy + cost(sell) - cost(ret);
    if (buy === cost(sell) || buy === cost(ret) || buy === sell) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. counted its stock eight days after the end of its year. The auditor attended and works the figure back to the balance sheet date. What was the stock at cost on 31 March 2026?`,
      tables: [{ caption: 'Count and movements', head: ['Point', '₹ or %'], rows: [[COUNTED, rupees(count)], [IN, rupees(buy)], [OUT, rupees(sell)], [BACK, rupees(ret)], [MARGIN, `${pct}%`]] }],
      conventions: ['All goods returned were fit for sale and were back in the store when it was counted.'],
      hints: ['Goods that came in after 31 March were not there on that day. Goods that went out were.', 'Turn selling prices into cost first.'],
      working: [
        { title: 'Selling price into cost', text: `Cost is ${100 - pct}% of the selling price: sent out ${rupees(cost(sell))}, returned ${rupees(cost(ret))}.` },
        { title: 'Back to 31 March', text: `${rupees(count)} − ${rupees(buy)} + ${rupees(cost(sell))} − ${rupees(cost(ret))} = ${rupees(answer)}.` },
      ],
      explanation: `The stock on 31 March 2026 was ${rupees(answer)}.`,
      answer,
      errors: [
        err(count - buy + sell - ret, 'Used selling prices for goods sent out and returned.', 'Stock is carried at cost, so the gross profit has to come off.', true),
        rng.bool() ? err(count + buy - cost(sell) + cost(ret), 'Worked forward instead of back.', 'Going back in time, receipts are taken off and dispatches are added.') : err(count - buy, 'Left out the goods sent out.', 'They were still in the store on 31 March.'),
        err(count - buy + cost(sell) + cost(ret), 'Added the goods returned.', 'They came in after 31 March, so they are taken off.'),
      ],
    };
  },
  check(q: McqQuestion) {
    const cost = (x: number) => (x * (100 - val(q, MARGIN))) / 100;
    return val(q, COUNTED) - val(q, IN) + cost(val(q, OUT)) - cost(val(q, BACK));
  },
});

// ---------------------------------------------------------------- c3

const whose = classifyTemplate({
  id: 'U15.whose-stock-is-it',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    here: { label: 'Client’s stock: owned, and in its own store', means: 'Goods in the store that the client has bought or made and not yet sold are its stock.' },
    away: { label: 'Client’s stock: owned, but held elsewhere', means: 'Goods with agents, job workers or carriers stay in stock as long as they belong to the client.' },
    other: { label: 'Not the client’s stock: the goods belong to another', means: 'Goods kept for a customer, a supplier or a principal are left out of the stock, even though they are in the store.' },
    gone: { label: 'Not the client’s stock: they have been sold and delivered', means: 'Goods sold and handed over to the customer have left the stock.' },
  },
  ask: 'Year end: 31 March. How should the auditor expect these goods to be treated in the stock of the client?',
  hints: ['Do not ask where the goods are. Ask who owns them on 31 March.'],
  items: [
    item('Cloth bought and paid for in February lies in the client’s own warehouse.', 'here', 'away', 'The client owns it and holds it.'),
    item('Finished chairs stand in the client’s yard. A customer has asked for a price, but has ordered nothing.', 'here', 'gone', 'Nothing has been sold.'),
    item('Goods received on 30 March are in the store. The supplier’s invoice will come in April.', 'here', 'other', 'The goods were delivered to the client, and a purchase has to be recorded in March.'),
    item('Soap sent to a consignment agent in Pune is still unsold on 31 March.', 'away', 'gone', 'An agent sells for the client. Until then the client owns the soap.'),
    item('Steel sent to a job worker for cutting is to come back in April.', 'away', 'other', 'The job worker only does work on the steel of the client.'),
    item('Cotton bought under terms by which it belonged to the client from the port of loading is still at sea.', 'away', 'other', 'By the terms of the contract the client owns it already.'),
    item('Radios sent to a dealer on approval have neither been accepted nor returned. The time to decide runs until 20 April.', 'away', 'gone', 'There is no sale until the dealer accepts or the time runs out.'),
    item('Spices are in the client’s store on consignment from a grower, who is paid for what is sold.', 'other', 'here', 'The grower remains the owner.'),
    item('A customer’s engines are in the client’s workshop for repair.', 'other', 'here', 'The client only works on them.'),
    item('Tins stored for a neighbour, who pays rent for the space, stand beside the client’s own tins.', 'other', 'here', 'The client is only the keeper.'),
    item('Tiles were sold and handed to the customer’s driver on 31 March. The invoice is dated 2 April.', 'gone', 'here', 'Delivery passed the tiles to the customer in March, so the sale belongs to March.'),
    item('Paint was delivered to a customer on 28 March on 60 days’ credit. The price is unpaid.', 'gone', 'away', 'The sale is complete. What the client has now is a debtor.'),
  ],
});

const PROFIT = 'Profit before tax in the draft accounts';
const TOO_HIGH: readonly (readonly [string, string])[] = [
  ['Goods received on 30 March and counted; purchase recorded in April (cost)', 'the purchase belongs to March, so expenses are too low'],
  ['Goods sold in March and kept at the customer’s request, but counted as own stock (cost)', 'the goods had been sold, so stock is too high'],
  ['Goods sent out on 3 April but invoiced and recorded as a March sale, not counted (gross profit)', 'the gross profit belongs to April'],
];
const TOO_LOW: readonly (readonly [string, string])[] = [
  ['Goods of the client with an agent, unsold and left out of the count (cost)', 'stock is too low'],
  ['Goods bought and recorded in March, still on the way and left out of the count (cost)', 'the goods are owned already, so stock is too low'],
  ['Goods handed to the customer on 31 March, not counted; sale recorded in April (selling price)', 'the sale belongs to March, so income is too low'],
];
const cutoff = figureTemplate({
  id: 'U15.profit-after-cut-off-errors',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const profit = rng.int(160, 480) * K;
    const down = rng.shuffle(TOO_HIGH).slice(0, 2) as [readonly [string, string], readonly [string, string]];
    const [first, second, up] = [down[0], rng.bool() ? down[1] : rng.pick(TOO_LOW), rng.pick(TOO_LOW)];
    if (second === up) return null;
    const [a, b, c] = [rng.int(12, 45) * K, rng.int(8, 40) * K, rng.int(5, 38) * K];
    const lowers = (x: readonly [string, string]) => TOO_HIGH.includes(x);
    const sign = (x: readonly [string, string]) => (lowers(x) ? -1 : 1);
    const rows = [[first, a], [second, b], [up, c]] as [readonly [string, string], number][];
    const answer = rows.reduce((s, [x, v]) => s + sign(x) * v, profit);
    const wrong = rows.map((_, i) => rows.reduce((s, [x, v], j) => s + (i === j ? -1 : 1) * sign(x) * v, profit));
    const all = rows.reduce((s, [x, v]) => s - sign(x) * v, profit);
    if (new Set([answer, all, ...wrong, profit]).size < 6) return null;
    const flip = (i: number, key?: true) => err(wrong[i]!, `Adjusted “${rows[i]![0][0]}” in the wrong direction.`, `Here ${rows[i]![0][1]}. The amount is ${lowers(rows[i]![0]) ? 'taken off' : 'added'}.`, key);
    const pick = rng.shuffle([0, 1, 2]);
    return {
      text: `An auditor tests the cut-off of ${rng.pick(COMPANIES)} Ltd. at 31 March 2026 and finds three errors. What is the profit before tax after they are corrected?`,
      tables: [money([[PROFIT, profit], ...rng.shuffle(rows.map(([x, v]) => [x[0], v] as [string, number]))], ['Point', '₹'])],
      conventions: ['The amounts are the full effect of each error on the profit.'],
      hints: ['Goods that belong to the year must be in stock or in sales, once and only once.', 'For each error ask: is the profit too high or too low?'],
      working: [...rows.map(([x, v]) => ({ title: x[0], text: `Here ${x[1]}: ${lowers(x) ? 'take off' : 'add'} ${rupees(v)}.` })), { title: 'Profit', text: `${rupees(profit)}${rows.map(([x, v]) => ` ${lowers(x) ? '−' : '+'} ${rupees(v)}`).join('')} = ${rupees(answer)}.` }],
      explanation: `The corrected profit is ${rupees(answer)}.`,
      answer,
      errors: [flip(pick[0]!, true), flip(pick[1]!), rng.bool() ? flip(pick[2]!) : err(all, 'Turned all three corrections round.', 'Stock or sales left out make the profit too low. Goods that do not belong to the year make it too high.')],
    };
  },
  check(q: McqQuestion) {
    return (q.prompt.tables?.[0]?.rows ?? []).slice(1).reduce((s, r) => s + (TOO_HIGH.some((x) => x[0] === r[0]) ? -1 : 1) * val(q, r[0] as string), val(q, PROFIT));
  },
});

// ---------------------------------------------------------------- c4

const VALUE: Scene[] = [
  scene('Raw material cost ₹ 80 a kg. Its price has fallen to ₹ 70. The product made from it is still sold well above its full cost. At what price does AS 2 carry the material?', 'At ₹ 80, as the product covers its cost', 'Materials are not written down if the finished products in which they are used still bring back their full cost.', ['At ₹ 70, as the price of the material is lower', 'Compared cost with the buying price.', 'What matters is whether the product still brings back the cost.'], ['At ₹ 75, as the middle of the two prices', 'Looked for a compromise.', 'AS 2 knows no middle value.'], ['At ₹ 150, as both prices are added for safety', 'Added two prices.', 'Stock is never carried above cost.']),
  scene('A client values one line of goods below cost, but sets this loss off against another line that will sell far above cost. No write-down is made. What is wrong?', 'Cost and net realisable value are compared item by item', 'A gain that has not been earned on one item may not hide the loss on another. Similar items may be grouped.', ['Nothing, as the total of the stock is above its cost', 'Compared totals.', 'The expected gain is not yet earned.'], ['Goods must always be shown at their selling price', 'Turned the rule round.', 'Selling price would bring in profit that is not earned.'], ['A loss may be recorded only when the goods are sold', 'Waited for the sale.', 'A write-down is made as soon as the value falls below cost.']),
  scene('A factory ran at half of its normal capacity because of a strike. The client spread all fixed overheads over the few units made. What does the auditor object to?', 'Fixed overheads are to be spread on the basis of normal capacity', 'The part that was not absorbed is an expense of the year. Otherwise idle time would be stored in the value of the stock.', ['Fixed overheads must never be a part of the cost of stock', 'Left out a part of the cost.', 'AS 2 includes fixed production overheads.'], ['Fixed overheads must be spread over the units sold only', 'Chose the wrong base.', 'They belong to production.'], ['Fixed overheads must be carried forward to the next year', 'Stored a loss.', 'Idle capacity is a cost of the year in which it happens.']),
  scene('Which of these costs may a manufacturer NOT include in the cost of finished goods?', 'The rent of the showroom and the pay of the sales staff', 'Selling costs are not costs of bringing the goods to their place and condition for sale.', ['The wages of the workers at the machines', 'Left out a direct cost of production.', 'Direct labour is part of the cost.'], ['The freight paid on raw materials bought', 'Left out a cost of purchase.', 'Carriage inwards is part of the cost.'], ['The power used by the machines in the factory', 'Left out a production overhead.', 'Variable production overheads are part of the cost.']),
  scene('Last year stock was valued by the first-in, first-out method, this year by the weighted average. The effect is material. What does the auditor check?', 'That the change is justified, and disclosed with its effect', 'A change of accounting policy needs a reason and a note. Otherwise the two years cannot be compared.', ['That the change is undone, as methods may never be changed', 'Took consistency for a ban.', 'A change is allowed if it gives a better presentation or a rule asks for it.'], ['That the change is kept secret, as both methods are allowed', 'Hid a change from readers.', 'Its effect on the profit has to be disclosed.'], ['That the lower of the two values has been taken in each month', 'Mixed the two methods.', 'One method is applied to all similar items.']),
  scene('How does an auditor best test the net realisable value of finished goods on 31 March?', 'With the prices reached in April and the costs of the sale', 'Sales after the year end show what the goods bring. The costs still to come are taken off.', ['With the price at which the goods were made', 'Used the cost.', 'Cost is the other side of the comparison.'], ['With the hopes of the sales manager for next year', 'Relied on wishes.', 'Actual sales are stronger evidence.'], ['With the prices printed in the catalogue of last year', 'Used an old list.', 'The market of the balance sheet date and just after it counts.']),
  scene('A client values stock by the last-in, first-out method and says that it gives the most careful profit. What does the auditor reply?', 'AS 2 does not allow this method', 'AS 2 allows first-in, first-out or weighted average cost for goods that are interchangeable.', ['The method is allowed for small companies only', 'Invented an exception.', 'It is not among the methods of AS 2.'], ['The method is allowed when prices are falling', 'Invented a condition.', 'The trend of prices does not matter.'], ['The method is allowed if all goods are old ones', 'Invented a condition.', 'The age of goods plays no part.']),
  scene('Goods with a cost of ₹ 6 lakh were water-damaged on 20 March. They can be sold for ₹ 2 lakh, after cleaning for ₹ 30,000. At what value should they stand on 31 March?', 'At ₹ 1,70,000', 'Net realisable value is the selling price less the cost still needed to sell: ₹ 2,00,000 − ₹ 30,000.', ['At ₹ 2,00,000', 'Left out the cost of cleaning.', 'Without cleaning the goods cannot be sold.'], ['At ₹ 6,00,000', 'Kept the cost.', 'The value has fallen below cost.'], ['At nil', 'Wrote the goods off.', 'They still bring in money.']),
  scene('A batch was spoilt because a valve was left open. Its cost of ₹ 3 lakh was spread over the good units in stock. What does the auditor object to?', 'Abnormal waste is an expense, and no part of the stock', 'AS 2 keeps out abnormal amounts of wasted material and labour. Normal loss of the process may stay in the cost.', ['The cost should be spread over the units sold as well', 'Chose a wider base.', 'It may not be spread over products at all.'], ['The cost should be carried forward and shared over two years', 'Stored a loss.', 'It belongs to the year in which it arose.'], ['The cost should be added to the price of the valve', 'Made an asset of a loss.', 'The valve is worth no more than before.']),
  scene('Of 300 units in stock, 200 are held for a firm contract at ₹ 120 each. The other 100 can be sold at ₹ 90. Each unit cost ₹ 100, and selling costs nothing. What is the value under AS 2?', '200 units at ₹ 100, and 100 units at ₹ 90', 'For units under a firm contract the contract price counts, and here it is above cost. The others are written down to what the market pays.', ['300 units at ₹ 90', 'Used the market price for all.', 'For 200 units a buyer is bound to pay ₹ 120.'], ['300 units at ₹ 100', 'Overlooked the low market price.', 'For 100 units only ₹ 90 will come in.'], ['200 units at ₹ 120, and 100 units at ₹ 90', 'Took a profit before the sale.', 'Stock is never carried above its cost.']),
  scene('Goods were bought for ₹ 8,00,000 after a trade discount, plus GST of ₹ 1,44,000, for which input tax credit is taken. Freight inwards was ₹ 20,000. What is the cost of the goods for the stock?', '₹ 8,20,000', 'Price after the discount, and freight inwards. GST that is recovered through the credit is no cost.', ['₹ 9,64,000', 'Added the GST.', 'It comes back through the input tax credit.'], ['₹ 8,00,000', 'Left out the freight.', 'It brings the goods to their place.'], ['₹ 9,44,000', 'Added the GST and left out the freight.', 'It should be the other way round.']),
  scene('A trader has a yearly overdraft. The interest on it is added to the value of the goods in stock, which are usually sold within six weeks. What does the auditor say?', 'The interest is an expense of the year', 'AS 2 leaves interest out of the cost of stock as a rule. Goods that are sold within weeks need no long time to get ready.', ['The interest is a part of the cost of the goods', 'Took finance for a cost of buying.', 'The goods would cost the same without the overdraft.'], ['The interest is taken off the value of the goods', 'Chose the wrong direction.', 'It touches the value neither way.'], ['The interest is added only to goods that are unsold', 'Looked for a middle way.', 'Unsold goods do not carry it either.']),
];
const value = sceneTemplate({ id: 'U15.valuation-cases', conceptId: 'c4', difficulty: 'medium', scenes: VALUE, hints: ['Compare cost with net realisable value for each item, and take the lower one.'] });

const ITEMS = ['Fans', 'Heaters', 'Lamps', 'Mixers', 'Irons'] as const;
const plain = (n: number) => rupees(n).replace('₹ ', '');
const HEAD = ['Item', 'Units', 'Cost a unit ₹', 'Selling price a unit ₹', 'Cost to sell a unit ₹'] as const;
const nrv = figureTemplate({
  id: 'U15.lower-of-cost-and-nrv',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const names = rng.shuffle(ITEMS).slice(0, 3);
    const low = rng.int(0, 2);
    const mid = (low + 1) % 3;
    const rows = names.map((name, i) => {
      const cost = rng.int(20, 60) * 20;
      const sell = rng.int(2, 5) * 10;
      // One item sells below cost; one has a price above cost, but not after the cost to sell; one is safe.
      const price = i === low ? cost - rng.int(3, 9) * 10 : i === mid ? cost + rng.int(0, 1) * 10 : cost + sell + rng.int(4, 12) * 10;
      return { name, n: rng.int(6, 30) * 50, cost, price, sell };
    });
    const lower = (r: { cost: number; price: number; sell: number }) => Math.min(r.cost, r.price - r.sell);
    const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + r.n * f(r), 0);
    const answer = sum(lower);
    const [atCost, noSell, atNrv] = [sum((r) => r.cost), sum((r) => Math.min(r.cost, r.price)), sum((r) => r.price - r.sell)];
    if (new Set([answer, atCost, noSell, atNrv, answer - rows[low]!.n * lower(rows[low]!), sum((r) => lower(r) - (lower(r) === r.cost ? r.sell : 0))]).size < 6) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. tests the value of finished goods on 31 March 2026. At which amount should these three items stand in the accounts?`,
      tables: [{ caption: 'Finished goods', head: [...HEAD], rows: rows.map((r) => [r.name, plain(r.n), plain(r.cost), plain(r.price), plain(r.sell)]) }],
      conventions: ['The three items are not similar, so each one is tested alone.'],
      hints: ['Net realisable value = selling price − cost to sell.', 'Take the lower amount for each item, and add up only then.'],
      working: [...rows.map((r) => ({ title: r.name, text: `Cost ${rupees(r.cost)}; net realisable value ${rupees(r.price)} − ${rupees(r.sell)} = ${rupees(r.price - r.sell)}. Lower: ${rupees(lower(r))} × ${plain(r.n)} = ${rupees(lower(r) * r.n)}.` })), { title: 'Total', text: `${rows.map((r) => rupees(lower(r) * r.n)).join(' + ')} = ${rupees(answer)}.` }],
      explanation: `The three items stand at ${rupees(answer)}, which is ${rupees(atCost - answer)} below cost.`,
      answer,
      errors: [
        err(noSell, 'Compared cost with the selling price.', 'The cost to sell has to be taken off the selling price first.', true),
        ...rng.shuffle([err(atCost, 'Took all the items at cost.', 'Two of them bring in less than they cost.'), err(atNrv, 'Took all the items at net realisable value.', 'For the item that sells well, cost is the lower amount.'), err(answer - rows[low]!.n * lower(rows[low]!), `Left out the ${rows[low]!.name.toLowerCase()}.`, 'Goods that sell below cost still have a value.'), err(sum((r) => lower(r) - (lower(r) === r.cost ? r.sell : 0)), 'Took the cost to sell off the cost price as well.', 'It comes off the selling price only.')]).slice(0, 2),
      ],
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => { const [n, c, p, e] = r.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number, number]; return s + n * Math.min(c, p - e); }, 0),
});

export const stockTemplates = asTwoMarks(says, meanings, stockTest, countTrue, countTf, countStatements, attend, rolled, whose, cutoff, value, nrv);
