/** U03 templates, second half: how much evidence and how good (c5), the ways to get it (c6), and the assertions it has to support (c7). */
import { asTwoMarks, classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c5

const EVIDENCE: Fact[] = [
  fact('Evidence from an outside source is, as a rule, more reliable than evidence from the client.', 'Evidence from the client is, as a rule, more reliable than evidence from an outside source.', 'An outsider who has no stake in the accounts has less reason to bend the truth.'),
  fact('Evidence that the auditor gets directly is, as a rule, more reliable than evidence got through others.', 'Evidence got through others is, as a rule, more reliable than evidence that the auditor gets directly.', 'What the auditor has seen cannot be changed on the way.'),
  fact('Written evidence is, as a rule, more reliable than an oral statement.', 'An oral statement is, as a rule, more reliable than written evidence.', 'A paper made at the time can be looked at again. Words can be denied.'),
  fact('An original document is, as a rule, more reliable than a photocopy.', 'A photocopy is, as a rule, more reliable than an original document.', 'A copy can hide a change.'),
  fact('The client’s own records are more reliable when its internal controls work well.', 'The client’s own records are equally reliable whether its internal controls work or not.', 'Good controls prevent and correct errors in the records.'),
  fact('The higher the risk of misstatement, the more or the better the evidence that is needed.', 'The higher the risk of misstatement, the less evidence is needed.', 'Evidence has to bring the remaining risk down to a low level.'),
  fact('A larger quantity of poor evidence does not make up for its poor quality.', 'A larger quantity of poor evidence makes up for its poor quality.', 'Ten letters written by the same interested person prove no more than one.'),
  fact('Sufficiency is about the quantity of evidence, appropriateness about its quality.', 'Sufficiency is about the quality of evidence, appropriateness about its quantity.', 'Appropriate means relevant to the point and reliable.'),
  fact('Evidence can be reliable and still have no bearing on the point to be proved.', 'Evidence that is reliable proves every point about an item.', 'Counting stock shows that it is there. It does not show who owns it.'),
  fact('Two sources that agree give more assurance than each of them alone.', 'Two sources that agree give less assurance than each of them alone.', 'If they do not agree, the auditor has to look further.'),
];
const evidence = factTemplate({ id: 'U03.true-of-evidence', conceptId: 'c5', difficulty: 'easy', about: 'audit evidence', facts: EVIDENCE, hints: ['Where does it come from, who handled it, and does it bear on the point?'] });
const evidenceStatements = statementsTemplate({ id: 'U03.statements-on-evidence', conceptId: 'c5', difficulty: 'complex', about: 'the quantity and the quality of audit evidence', facts: EVIDENCE, hints: ['Quantity and quality are two questions. Relevance comes before reliability.'] });

const BEST: Scene[] = [
  scene('Which piece of evidence is the most reliable on the amount in the bank on 31 March?', 'A letter that the bank sends straight to the auditor', 'The bank is an outsider, and the letter does not pass through the client’s hands.', ['A bank statement printed out by the cashier', 'Overlooked who had the paper in hand.', 'The cashier could have changed the printout.'], ['The bank column of the client’s own cash book', 'Chose the record that is being tested.', 'It cannot prove itself.'], ['The word of the finance head on the balance', 'Chose an oral statement of the client.', 'It is the weakest of the four.']),
  scene('Which piece of evidence is the most reliable on whether a new lorry exists?', 'The lorry, seen by the auditor and matched by its number', 'What the auditor sees directly is strong evidence that a thing exists.', ['The invoice of the dealer, shown by the client', 'Proved the purchase, not the lorry of today.', 'The lorry may have been sold since.'], ['The entry in the client’s register of assets', 'Chose the client’s own record.', 'An entry can stand for a thing that is not there.'], ['A photo of a lorry that the client sends by mail', 'Trusted a picture from the client.', 'It may show another lorry.']),
  scene('Which piece of evidence is the most reliable on what a customer owes on 31 March?', 'The customer’s written reply, sent straight to the auditor', 'The customer is outside the business and has no reason to admit too much.', ['The copy of the sales invoice in the client’s file', 'Chose a paper made by the client.', 'It does not show whether the customer has paid since.'], ['The balance on the customer’s account in the ledger', 'Chose the record that is being tested.', 'The entry may be wrong.'], ['A note of the sales head that the customer is good', 'Chose the opinion of an interested person.', 'The sales head may gain from high sales.']),
  scene('Which piece of evidence is the most reliable on who owns a building?', 'The registered title deed, seen in the original', 'It is a formal outside document that settles who the owner is.', ['A walk through the building with the manager', 'Took existence for ownership.', 'A tenant can show a building too.'], ['A receipt for painting the building last year', 'Chose evidence on a side matter.', 'Tenants also have buildings painted.'], ['A photocopy of the deed, made and signed by the client', 'Preferred the copy to the original.', 'A copy can hide a change.']),
  scene('Which piece of evidence is the most reliable on the wages of a worker who left in June?', 'The signed letter of resignation, matched with the pay sheet', 'A paper signed by the worker can be compared with the last wages paid, so that payments after June come to light.', ['The memory of the wage clerk about the worker', 'Relied on memory.', 'The clerk may be the one who drew the wages.'], ['The average wage of all workers of the factory', 'Used a general figure for one person.', 'It says nothing about the time of leaving.'], ['The pay sheet alone, as it is printed each month for the factory', 'Chose the record that is being tested.', 'It may list people who have left.']),
  scene('Which piece of evidence is the most reliable on the weight of scrap in a yard?', 'A weighing that the auditor attends', 'The auditor sees the scale, the scrap and the result at first hand.', ['The storekeeper’s estimate, given on the phone', 'Relied on an oral estimate of the client.', 'It cannot be checked afterwards.'], ['The weight written in last year’s stock list', 'Used old evidence.', 'The scrap of this year is another heap.'], ['The budget for scrap, approved by the board', 'Took a plan for a fact.', 'A budget says what was expected.']),
  scene('Which piece of evidence is the most reliable on goods received from a supplier in March?', 'The supplier’s delivery note, signed at the gate on arrival', 'It was made outside the business and signed at the time by a person who took in the goods.', ['A list typed by the buyer in June', 'Chose a paper made later, for the auditor.', 'It rests on memory or on other papers.'], ['The purchase order sent in February', 'Took the order for the delivery.', 'What was ordered may never have come.'], ['The buyer’s statement that all goods came', 'Chose an oral statement.', 'The buyer may not have been at the gate.']),
  scene('Which piece of evidence is the most reliable on the outcome of a lawsuit against the client?', 'The judgment of the court, read by the auditor', 'It is the source itself, and it comes from outside.', ['A summary written by the client’s sales head', 'Chose an account at second hand.', 'It may leave out what is unpleasant.'], ['A rumour told by one of the competitors', 'Took talk for evidence.', 'The competitor may have an interest in it.'], ['The amount that was provided for last year', 'Took an old estimate for the result.', 'It was made before the outcome was known.']),
];
const best = sceneTemplate({ id: 'U03.most-reliable', conceptId: 'c5', difficulty: 'medium', scenes: BEST, hints: ['Who made the paper, through whose hands did it go, and does it bear on this very point?'] });

const ENOUGH: Scene[] = [
  scene('The auditor counted all machines on the list, and each of them is there. The auditor concludes that the company owns them. What is wrong?', 'The count proves that they exist, not that they are owned', 'Machines on hire or lease stand in the factory too. Ownership needs invoices or contracts.', ['Nothing, as what stands in the factory belongs to the company', 'Took presence for ownership.', 'Hired machines also stand there.'], ['The count should have been left to the storekeeper of the company', 'Preferred weaker evidence.', 'What the auditor sees is more reliable.'], ['Only a sample may be counted, and never the whole list', 'Invented a limit.', 'A full count is allowed, though often not needed.']),
  scene('Forty delivery notes support the sales of March. All forty were typed by the same sales clerk on one day in April. How good is this evidence?', 'Weak in quality, however many notes there are', 'They were made afterwards by one person who may have an interest. The number does not cure that.', ['Strong, as forty papers are more than enough for one month', 'Counted papers and did not weigh them.', 'Quantity cannot replace quality.'], ['Strong, as typed notes are clearer than handwritten ones', 'Looked at the form.', 'What counts is when and by whom they were made.'], ['Useless, as delivery notes never count as evidence', 'Went too far.', 'A note signed at the time by the customer is good evidence.']),
  scene('A customer confirms owing ₹ 6 lakh on 31 March. The auditor knows that the customer has been closed by a court. What has the reply proved?', 'That the debt exists, but not that it will be paid', 'Existence and value are two points. The value needs evidence on the means of the customer.', ['That the debt exists and is worth ₹ 6 lakh', 'Took a confirmation for a proof of value.', 'A customer without money can confirm a debt too.'], ['Nothing, as a closed customer cannot owe money', 'Mixed up owing and paying.', 'The debt remains even if it cannot be paid.'], ['That the sale was made at the right price', 'Drew a conclusion that the reply does not allow.', 'The reply is about the balance.']),
  scene('The ledger says that a supplier is owed ₹ 3 lakh. The supplier writes to the auditor that it is ₹ 5 lakh. The accountant says the supplier is mistaken. What next?', 'Look for further evidence until the difference is explained', 'Sources that disagree call for more work. An invoice on its way or a missing entry may be behind it.', ['Take the average of the two figures, which is ₹ 4 lakh', 'Split the difference.', 'An average of a right and a wrong figure is wrong.'], ['Accept the ledger, as the accountant keeps the books', 'Chose the record that is being tested.', 'The outside source is as a rule more reliable.'], ['Drop the item, as evidence that disagrees cancels out', 'Gave up where more work is needed.', 'The disagreement is itself a finding.']),
  scene('Risk of misstatement in cash sales is judged high, and in rent received low. How should the evidence differ?', 'More or better evidence on cash sales than on rent', 'The higher the risk, the more persuasive the evidence has to be.', ['The same amount on both, to be fair to the staff', 'Treated different risks alike.', 'Work should go where misstatements are likely.'], ['More on rent, as it is the easier area to test', 'Chose the easy way.', 'Ease of testing does not lower the risk in cash sales.'], ['None on cash sales, as they are too risky to test', 'Avoided the main problem.', 'High risk calls for more work.']),
  scene('The auditor wants to know whether any liabilities have been left out. Which evidence is relevant?', 'Payments and supplier invoices after the year end', 'What was paid or billed soon after the year end may belong to the old year. The list of creditors shows only what has been recorded.', ['Invoices behind the items on the list of creditors', 'Tested what is on the list.', 'What is missing cannot be found by starting from the list.'], ['A letter to those customers who owe the most money', 'Tested another balance.', 'Customers are debtors and not creditors.'], ['A count of the cash that is in the office safe', 'Tested another balance.', 'Cash says nothing about unpaid bills.']),
  scene('Bills of a hotel were tested for April and May. The auditor concludes that bills are right for the whole year. The staff was replaced in September. What is missing?', 'Evidence on the months after the change of staff', 'Evidence is needed for the whole period. A change of people makes it doubtful that later months are like the earlier ones.', ['Nothing, as two good months speak for the rest', 'Drew a conclusion for months that were different.', 'New staff may work in another way.'], ['A third test of the bills for April and May', 'Tested the same months again.', 'More of the same does not cover the rest.'], ['A letter from the old staff on their work', 'Looked back and not ahead.', 'The doubt concerns the months after they left.']),
  scene('Two pieces of evidence are to be had: a cheap one that is weak and a costly one that is strong. The item is material and there is no other way. May cost decide?', 'No, cost alone is no reason to leave out a needed test', 'Cost and use are weighed when there is a choice. But when a test is needed and has no substitute, its cost is no excuse.', ['Yes, the cheaper piece should always be taken first', 'Let the budget decide.', 'Weak evidence on a material item is not enough.'], ['Yes, provided that the client agrees to the choice', 'Asked the wrong side.', 'The auditor answers for the evidence.'], ['No, and the costly one must be used for every item', 'Went too far.', 'Small and safe items need less.']),
];
const enough = sceneTemplate({ id: 'U03.does-it-prove-the-point', conceptId: 'c5', difficulty: 'complex', scenes: ENOUGH, hints: ['Say exactly what the evidence proves, and compare that with the conclusion.'] });

// ---------------------------------------------------------------- c6

const WAYS = {
  inspection: { label: 'Inspection', means: 'Inspection means examining records, documents or things.' },
  observation: { label: 'Observation', means: 'Observation means watching a process that others carry out.' },
  confirmation: { label: 'External confirmation', means: 'An external confirmation is a written reply that an outsider sends straight to the auditor.' },
  recalculation: { label: 'Recalculation', means: 'Recalculation means checking the arithmetic of a paper.' },
  reperformance: { label: 'Reperformance', means: 'Reperformance means that the auditor carries out a control or procedure again.' },
  analytical: { label: 'Analytical procedure', means: 'An analytical procedure judges figures by relationships that can be expected.' },
  inquiry: { label: 'Inquiry', means: 'Inquiry means putting questions to people who know, inside or outside the business.' },
} as const;
const ways = classifyTemplate({
  id: 'U03.which-procedure',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: WAYS,
  ask: 'Which procedure for getting audit evidence is this?',
  hints: ['Does the auditor look, watch, ask, write, add up, do it again, or compare?'],
  items: [
    item('The auditor reads the lease contract of a warehouse.', 'inspection', 'inquiry', 'A document is being examined.'),
    item('The auditor looks over a new press and notes its number.', 'inspection', 'observation', 'A thing is being examined, and nobody’s work is being watched.'),
    item('The auditor watches how the staff count the stock.', 'observation', 'inspection', 'A process carried out by others is being watched.'),
    item('The auditor stands at the gate and sees whether every lorry is weighed.', 'observation', 'reperformance', 'The auditor watches and does not do the weighing.'),
    item('A supplier is asked to write to the audit firm what it is owed.', 'confirmation', 'inquiry', 'An outsider answers in writing, straight to the auditor.'),
    item('The bank tells the auditor in a letter which securities it holds for the client.', 'confirmation', 'inspection', 'The evidence comes in writing from an outside party.'),
    item('The auditor multiplies quantity by rate on the stock sheets and adds up the column.', 'recalculation', 'reperformance', 'Only the arithmetic is being checked.'),
    item('The auditor works out the depreciation on the list of assets again, at the client’s own rates.', 'recalculation', 'analytical', 'The sums of the client are being repeated.'),
    item('The auditor makes the bank reconciliation of March afresh, from the bank statement and the cash book.', 'reperformance', 'recalculation', 'A whole control of the client is carried out again, and not only its sums.'),
    item('The auditor matches order, receipt and invoice for ten purchases, as the client’s clerk had to do.', 'reperformance', 'observation', 'The auditor does the control again.'),
    item('The auditor compares the wage bill with the number of workers and the average wage.', 'analytical', 'recalculation', 'A figure is judged by what could be expected.'),
    item('The auditor sets the ratio of freight to sales beside that of last year and sees that it has doubled.', 'analytical', 'confirmation', 'Figures are studied through a relationship that may be expected between them.'),
    item('The auditor asks the storekeeper how damaged goods are dealt with.', 'inquiry', 'observation', 'A person who knows is being asked.'),
    item('The auditor talks with the plant head about machines that stand idle.', 'inquiry', 'inspection', 'Information is sought by a talk.'),
  ],
});

const waysMatch = matchTemplate({
  id: 'U03.match-procedure-and-limit',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each procedure with its weak point.',
  heads: ['Procedure', 'Weak point'],
  hints: ['Ask of each procedure: what could still be wrong afterwards?'],
  pairs: [
    ['Inspection of a machine', 'Shows that it exists, not who owns it'],
    ['Observation of a process', 'Shows only that moment, and people take care when they are watched'],
    ['Inquiry of the staff', 'An answer needs support from other evidence'],
    ['Recalculation of a list', 'The sums may be right while the quantities are wrong'],
    ['Confirmation by a customer', 'Shows that the debt exists, not that it will be paid'],
    ['Comparison of a ratio with last year', 'Says that something is unusual, but not what'],
    ['Reading a photocopied paper', 'A change on the original may not be seen'],
  ],
});

const purposes = classifyTemplate({
  id: 'U03.what-is-the-test-for',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    risk: { label: 'Risk assessment procedure', means: 'Risk assessment procedures build an understanding of the entity and show where misstatements may arise.' },
    control: { label: 'Test of controls', means: 'A test of controls asks whether a control worked through the period.' },
    detail: { label: 'Substantive test of details', means: 'A test of details looks for misstatements in single transactions or balances.' },
    analytical: { label: 'Substantive analytical procedure', means: 'A substantive analytical procedure looks for misstatements by comparing a figure with an expected one.' },
  },
  ask: 'What kind of audit procedure is this, judged by its purpose?',
  hints: ['Is the aim to learn, to see whether a control works, or to test a figure?'],
  items: [
    item('At the start of the audit, the auditor asks the managers which new products and rivals there are.', 'risk', 'control', 'The auditor wants to understand the business and its risks.'),
    item('The auditor follows one sale through the system, only to understand how sales are recorded.', 'risk', 'detail', 'The aim is to understand the system. The amount of this sale does not matter.'),
    item('While planning, the auditor compares draft figures with last year’s to see where to look first.', 'risk', 'analytical', 'The comparison serves the plan. No figure is being accepted yet.'),
    item('The auditor looks at 40 payment vouchers to see whether each was approved by the right person.', 'control', 'detail', 'The question is whether the approval works, not whether the amounts are right.'),
    item('The auditor checks whether passwords were changed every quarter, as the rules demand.', 'control', 'risk', 'A rule of the client is tested in its working.'),
    item('The auditor tests whether the bank reconciliation was made and signed in each of the 12 months.', 'control', 'analytical', 'It is about the working of a control through the year.'),
    item('The auditor writes to 60 customers to confirm what they owe.', 'detail', 'control', 'Single balances are being tested.'),
    item('The auditor compares the price and quantity on 30 invoices with the orders and the goods received, to test the amount of purchases.', 'detail', 'control', 'Single transactions are tested for misstatement.'),
    item('The auditor counts the cash in the safe and compares it with the balance in the books.', 'detail', 'risk', 'A balance is tested directly.'),
    item('To test rent received, the auditor multiplies the flats by the rent and the months, and compares the result with the ledger.', 'analytical', 'detail', 'The recorded total is judged by an expected figure.'),
    item('To test interest paid, the auditor applies the rate to the average loan and looks into the gap.', 'analytical', 'control', 'An expected figure is the test for the recorded one.'),
    item('The auditor accepts the fuel cost after comparing it with the kilometres driven and the price of fuel.', 'analytical', 'risk', 'The comparison itself is the evidence for the amount.'),
  ],
});

// ---------------------------------------------------------------- c7

const CLAIMS = {
  occurrence: { label: 'Occurrence', means: 'Occurrence means that the recorded transaction took place and concerns the entity.' },
  existence: { label: 'Existence', means: 'Existence means that the asset or liability is there on the date of the accounts.' },
  completeness: { label: 'Completeness', means: 'Completeness means that nothing which should be recorded has been left out.' },
  rights: { label: 'Rights and obligations', means: 'Rights and obligations means that the assets belong to the entity and the liabilities are its own.' },
  valuation: { label: 'Valuation', means: 'Valuation means that the item stands in the accounts at the right amount.' },
  cutoff: { label: 'Cut-off', means: 'Cut-off means that the transaction stands in the right period.' },
  classification: { label: 'Classification', means: 'Classification means that the item stands in the right account.' },
} as const;
const claimsMatch = matchTemplate({
  id: 'U03.match-claim-and-question',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each assertion with the question that it settles.',
  heads: ['Assertion', 'Question'],
  hints: ['An assertion is what the management claims when it puts a figure into the accounts.'],
  pairs: [
    ['Occurrence', 'Whether the sale really took place'],
    ['Existence', 'Whether the asset is really there on 31 March'],
    ['Completeness', 'Whether anything has been left out'],
    ['Rights and obligations', 'Whether the item belongs to the company'],
    ['Valuation', 'Whether the balance stands at the right amount'],
    ['Cut-off', 'Whether the item belongs to this year'],
    ['Classification', 'Whether the item stands in the right account'],
  ],
});
const claims = classifyTemplate({
  id: 'U03.which-claim-is-wrong',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: CLAIMS,
  ask: 'Which assertion of the management is most directly wrong here?',
  hints: ['Is the item false, missing, not owned, wrongly valued, in the wrong year or in the wrong account?'],
  items: [
    item('A sale to a customer who does not exist was entered in the sales book.', 'occurrence', 'completeness', 'The transaction never took place.'),
    item('Wages for five workers who had never worked there were booked as an expense.', 'occurrence', 'classification', 'The expense stands for work that was never done.'),
    item('The balance sheet shows 300 bags of rice that nobody can find in any store.', 'existence', 'valuation', 'The asset is not there.'),
    item('The register shows a car that was wrecked and scrapped two years ago.', 'existence', 'rights', 'There is no such car any more.'),
    item('A supplier’s bill for goods received in February was put into a drawer and never entered.', 'completeness', 'cutoff', 'A purchase and a liability have been left out.'),
    item('A bank loan that the company took in January appears nowhere in the accounts.', 'completeness', 'existence', 'A liability is missing.'),
    item('Goods that a trader left with the company only for storage are shown as its own stock.', 'rights', 'existence', 'The goods are there, but they belong to somebody else.'),
    item('A flat that belongs to a director is listed among the buildings of the company.', 'rights', 'classification', 'The company has no title to it.'),
    item('Stock that has gone out of fashion is still shown at its full cost, though it can be sold only for half.', 'valuation', 'existence', 'The stock is there and is owned, but the amount is too high.'),
    item('Debtors include in full a customer who will pay only a quarter of the debt.', 'valuation', 'rights', 'The debt exists, but it is worth less.'),
    item('Goods sent out on 4 April were entered as a sale of March.', 'cutoff', 'occurrence', 'The sale is real, but it belongs to the next year.'),
    item('Freight on goods carried on 6 April was entered as a cost of March.', 'cutoff', 'valuation', 'The cost is real, but it belongs to April and so to the next year.'),
    item('The cost of a new machine was entered under repairs.', 'classification', 'valuation', 'The amount is right, but the account is wrong.'),
    item('Interest received was added to sales.', 'classification', 'occurrence', 'The income is real, but stands under the wrong head.'),
  ],
});

const DIRECTION: Scene[] = [
  scene('The auditor picks items from the asset register and goes to look for them in the factory. Which question does this answer?', 'Existence: are the recorded assets there?', 'The test starts from the books and goes to the things. What was never recorded cannot come to light in this way.', ['Completeness: have all the assets been recorded?', 'Took the test in the other direction.', 'For this one has to start from the things on the floor.'], ['Valuation: do the assets stand at the right amount?', 'Expected too much of a look.', 'Seeing a machine does not show its cost.'], ['Rights: do the assets belong to the company?', 'Took existence for ownership.', 'A hired machine can be seen too.']),
  scene('The auditor picks machines on the factory floor and looks for them in the asset register. Which question does this answer?', 'Completeness: have all the assets been recorded?', 'The test starts from the things and goes to the books, so a machine that was not entered will be noticed.', ['Existence: are the recorded assets there?', 'Took the test in the other direction.', 'For this one has to start from the register.'], ['Valuation: do the assets stand at the right amount?', 'Expected too much of the test.', 'Finding the entry does not prove the amount.'], ['Cut-off: do the assets stand in the right year?', 'Chose a question on time.', 'The date of the purchase is not looked at.']),
  scene('Which test helps most to find sales that were made but never entered?', 'From the delivery notes to the sales book', 'What went out of the gate is the starting point. Each delivery should have its entry.', ['From the sales book to the delivery notes', 'Started from the entries.', 'A sale that was not entered is not in the sales book.'], ['From the sales book to the customers’ accounts', 'Followed the entries within the books.', 'Both records leave out the same sale.'], ['From the customers’ accounts to the bank', 'Tested receipts and not sales.', 'A sale left out has no account to start from.']),
  scene('Which test helps most to find false sales, entered without any delivery?', 'From the sales book to the delivery notes', 'The entry is the starting point. A false sale has no signed note.', ['From the delivery notes to the sales book', 'Started from the deliveries.', 'A false sale has none, so it would never be picked.'], ['From the stock on hand to the stock register', 'Tested the goods that are still there.', 'A false sale shows only in the sales book.'], ['From the price list to the sales invoices', 'Tested the price.', 'A false sale may have the right price.']),
  scene('Management wants the profit to look high. For which claim about expenses is the auditor most careful?', 'Completeness, as expenses may have been left out', 'Leaving out an expense raises the profit. So the search goes for what is missing.', ['Occurrence, as expenses may have been invented', 'Looked for errors that lower the profit.', 'An invented expense would work against the aim.'], ['Existence, as expenses may have been counted twice', 'Looked for errors that lower the profit.', 'Counting twice makes the profit smaller.'], ['Rights, as expenses may belong to the directors', 'Chose a claim that fits assets and liabilities.', 'Private costs in the books would lower the profit as well.']),
  scene('An owner wants to pay less tax and so wants a low profit. For which claim about sales is the auditor most careful?', 'Completeness, as sales may have been left out', 'Sales that are left out lower the profit and the tax.', ['Occurrence, as sales may have been invented', 'Looked for errors that raise the profit.', 'False sales would increase the tax.'], ['Cut-off, as sales of April may stand in March', 'Looked for errors that raise the profit.', 'Bringing sales forward makes this year’s profit larger.'], ['Valuation, as sales may be priced too high', 'Looked for errors that raise the profit.', 'The owner would gain by the opposite.']),
  scene('Goods held for a trader were counted along with the stock. The count was exact. Which claim fails, and how is it found?', 'Rights: by asking whose goods they are and reading the storage contract', 'Counting cannot show the owner. Papers and questions can.', ['Existence: by counting the same goods once more', 'Repeated a test that went well.', 'The goods are there.'], ['Valuation: by checking the cost of the goods on the invoices', 'Looked at the amount.', 'Goods of another person do not belong there at any amount.'], ['Completeness: by looking for more goods in other stores', 'Looked for missing goods.', 'There is too much in the list and not too little.']),
  scene('The last delivery note of March is no. 880. The sales book of March contains note no. 886. Which claim fails?', 'Cut-off, as sales of April stand in March', 'Notes after 880 were written in April, so their sales belong to the next year.', ['Completeness, as six sales are missing in March', 'Read the numbers the wrong way.', 'There are too many sales in March.'], ['Existence, as the goods of these notes never left', 'Took a wrong date for a false sale.', 'The notes are real.'], ['Classification, as they stand in the wrong account', 'Chose the account and not the period.', 'They are sales, but of the next year.']),
];
const direction = sceneTemplate({ id: 'U03.direction-of-the-test', conceptId: 'c7', difficulty: 'complex', scenes: DIRECTION, hints: ['Where does the test start: in the books or outside them?', 'What is missing in the books cannot be found by starting from the books.'] });

export const evidenceTemplates = asTwoMarks(evidence, evidenceStatements, best, enough, ways, waysMatch, purposes, claimsMatch, claims, direction);
