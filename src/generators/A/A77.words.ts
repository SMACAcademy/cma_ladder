/** A77 word templates: the way from two balance sheets to a statement, accounts that hide a figure, adjustments, working capital under Schedule III, plant, shares and debentures, and the two methods. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A73.shared';

// ---------------------------------------------------------------- c1: from two balance sheets to a statement

const WAY: Fact[] = [
  fact('The closing cash in the cash flow statement must agree with cash and cash equivalents in the Balance Sheet.', 'The closing cash in the cash flow statement must agree with the Surplus in the Balance Sheet.', 'This agreement is the last check on the whole statement.'),
  fact('A transfer to General Reserve is added back when profit is rebuilt from the change in Surplus.', 'A transfer to General Reserve is deducted when profit is rebuilt from the change in Surplus.', 'The transfer came out of the profit of the year, so the change in Surplus is too small by that sum.'),
  fact('A final dividend declared and paid this year for last year is a payment of this year.', 'A final dividend declared and paid this year for last year belongs in last year’s cash flow statement.', 'The statement follows the cash and not the year for which a dividend is declared.'),
  fact('A dividend proposed after the year-end is left out of the cash flow statement of that year.', 'A dividend proposed after the year-end is a financing payment of that year.', 'It has been neither declared by the shareholders nor paid by the year-end.'),
  fact('Two balance sheets alone do not show the cost of a machine that was sold. A note has to give it.', 'Two balance sheets alone show the cost of every machine that was sold.', 'The balance shows only the net effect of purchases, sales and depreciation.'),
  fact('A non-cash deal, such as a building taken over for shares, is described outside the cash flow statement.', 'A non-cash deal, such as a building taken over for shares, is shown as a receipt and as a payment.', 'No cash moved, but the reader still has to know of it.'),
  fact('Profit credited straight to Capital Reserve is not in the profit of the year.', 'Profit credited straight to Capital Reserve is included in the profit of the year.', 'Nothing has to be taken off for it when operating cash is worked out.'),
  fact('Net profit before tax is the starting point of the indirect method under AS 3.', 'Gross profit is the starting point of the indirect method under AS 3.', 'Tax paid is then deducted on a line of its own.'),
  fact('An interim dividend paid during the year is added back when profit is rebuilt from the change in Surplus.', 'An interim dividend paid during the year is ignored when profit is rebuilt from the change in Surplus.', 'It has already been taken out of Surplus.'),
];
const way = twoMarks(factTemplate({ id: 'A77.true-from-two-balance-sheets', conceptId: 'c1', difficulty: 'easy', about: 'a cash flow statement prepared from two balance sheets', facts: WAY, hints: ['Ask what each figure in a Balance Sheet can tell, and what it hides.'] }));

const account = twoMarks(
  matchTemplate({
    id: 'A77.match-figure-and-account',
    conceptId: 'c1',
    difficulty: 'easy',
    intro: 'Each missing figure is found by drawing up one account. Match the figure with the account.',
    heads: ['Missing figure', 'Account'],
    pairs: [
      ['Tax paid in the year', 'Provision for tax'],
      ['Price of new machines', 'Plant'],
      ['Profit before appropriations', 'Surplus'],
      ['Depreciation charged this year', 'Accumulated depreciation'],
      ['Premium received on new shares', 'Securities Premium'],
      ['Face value of debentures redeemed', 'Debentures'],
      ['Cash received from customers', 'Trade receivables'],
      ['Cost of investments sold', 'Long-term investments'],
      ['Cash paid for goods', 'Trade payables'],
      ['Dividend paid after unclaimed sums', 'Unpaid dividend'],
    ],
    hints: ['Which account would the missing entry be posted to?'],
  }),
);

// ---------------------------------------------------------------- c2: adjustments

const ADJUST: Fact[] = [
  fact('A premium on redeeming debentures that was charged to profit is added back in operating activities.', 'A premium on redeeming debentures that was charged to profit stays in operating activities.', 'The holders receive it with the face value, as one financing payment.'),
  fact('A premium on redemption met from Securities Premium needs no adjustment in operating activities.', 'A premium on redemption met from Securities Premium is added back in operating activities.', 'It never lowered the profit.'),
  fact('If the rise in the provision for doubtful debts is added back, receivables are taken gross.', 'If the rise in the provision for doubtful debts is added back, receivables are taken net of the provision.', 'Net receivables already hold the effect of the provision, so it would count twice.'),
  fact('Goodwill amortised during the year is added back to profit.', 'Goodwill amortised during the year is an investing payment.', 'Amortisation spreads an earlier cost. Nothing is paid this year.'),
  fact('A fall in the value of inventories, written off in profit, needs no line of its own if the change in inventories is taken from the balances.', 'A fall in the value of inventories, written off in profit, is added back and the change in the balances is also taken in full.', 'The lower closing balance already brings the sum back.'),
  fact('A loss on a scrapped machine is added back, though the machine brought in nothing.', 'A loss on a scrapped machine is not added back, because the machine brought in nothing.', 'The loss lowered the profit without any payment. Under investing there is simply nothing to show.'),
  fact('Interest earned by a manufacturer is taken off the profit in operating activities.', 'Interest earned by a manufacturer is added to the profit in operating activities.', 'It is already in the profit, and it belongs under investing.'),
  fact('Bad debts written off need no line of their own if the change in receivables is taken from the balances.', 'Bad debts written off are added back, and the whole change in receivables is also taken.', 'Profit and receivables both fell by the same sum, so the two effects cancel out.'),
];
const adjust = twoMarks(factTemplate({ id: 'A77.true-adjustments-to-profit', conceptId: 'c2', difficulty: 'medium', about: 'adjusting profit to reach operating cash', facts: ADJUST, hints: ['Has the profit felt the item? Do the balances already hold its effect?'] }));

// ---------------------------------------------------------------- c3: working capital

const PLACES = {
  working: { label: 'A change in working capital', means: 'Working capital here holds only balances that arise from buying, making and selling.' },
  tax: { label: 'Finding the tax paid', means: 'The tax paid is found from the balances of income tax and the charge of the year.' },
  investing: { label: 'Finding an investing figure', means: 'Investing figures need the balances that belong to plant or investments.' },
  financing: { label: 'Finding a financing figure', means: 'Financing figures need the balances that belong to lenders or shareholders.' },
} as const;
const useOf = twoMarks(
  classifyTemplate({
    id: 'A77.use-of-a-current-item',
    conceptId: 'c3',
    difficulty: 'medium',
    cats: PLACES,
    ask: 'A manufacturer prepares its cash flow statement under AS 3 from two balance sheets. For what is the change in this balance used?',
    hints: ['Look at where the balance comes from and not at its heading in the Balance Sheet.'],
    items: [
      item('Trade payables for raw material', 'working', 'financing', 'Suppliers of material are a part of the operating cycle.'),
      item('Advances from customers', 'working', 'financing', 'They are money for goods to be sold.'),
      item('Prepaid insurance on the factory', 'working', 'investing', 'It is an operating cost paid ahead.'),
      item('Statutory dues such as GST payable', 'working', 'tax', 'GST on sales and purchases is a part of trading. It is not income tax.'),
      item('Provision for income tax, less advance tax', 'tax', 'working', 'With the tax charge it gives the tax paid.'),
      item('Tax refund due from the income tax department', 'tax', 'working', 'It lowers the tax paid when it comes in.'),
      item('Payable to the builder of a new factory', 'investing', 'working', 'It shows how much of the new factory has not been paid for.'),
      item('Advance given to the maker of a machine', 'investing', 'working', 'It is cash already paid for a long-term asset.'),
      item('Interest accrued on a bank deposit of two years', 'investing', 'working', 'It is used to find the interest received, an investing receipt here.'),
      item('Current maturities of a term loan', 'financing', 'working', 'They are a part of the loan and go with the long-term part.'),
      item('Interest accrued on debentures', 'financing', 'working', 'With the finance cost it gives the interest paid.'),
      item('Unpaid dividend', 'financing', 'working', 'With the dividend declared it gives the dividend paid.'),
    ],
  }),
);

// ---------------------------------------------------------------- c4: plant and investments

const PLANT: Scene[] = [
  {
    stem: 'A machine with a book value of ₹ 90,000 was given in part exchange for a new one priced at ₹ 6,00,000. The seller allowed ₹ 1,10,000 for it, and the rest was paid in cash. The profit of the year includes the gain. What does the cash flow statement show?',
    correct: '₹ 4,90,000 paid under investing, and ₹ 20,000 taken off the profit',
    wrong: [
      err('₹ 6,00,000 paid and ₹ 1,10,000 received under investing, with no other entry', 'Showed a receipt that never came.', 'The old machine was given and not sold for cash. Only the difference was paid.', true),
      err('₹ 4,90,000 paid under investing, and nothing taken off the profit', 'Left the gain in operating cash.', 'The gain of ₹ 20,000 raised the profit without bringing operating cash.'),
      err('₹ 5,10,000 paid under investing, and ₹ 20,000 taken off the profit', 'Deducted the book value from the price.', 'The seller deducted what was allowed, which is ₹ 1,10,000.'),
    ],
    why: '6,00,000 − 1,10,000 = ₹ 4,90,000 was paid. The gain is 1,10,000 − 90,000 = ₹ 20,000.',
  },
  {
    stem: 'A building was revalued upwards by ₹ 8,00,000 and the rise was credited to Revaluation Reserve. The Balance Sheet shows the building ₹ 12,00,000 higher than last year. Nothing was sold or depreciated. How much was paid for additions?',
    correct: '₹ 4,00,000, as the revaluation brought no payment',
    wrong: [
      err('₹ 12,00,000, as this is the rise in the balance', 'Took the whole rise as cash.', 'The revaluation raised the balance without any payment.', true),
      err('₹ 20,00,000, as the revaluation is added to the rise', 'Added in place of deducting.', 'The revaluation is already inside the rise.'),
      err('Nothing, as a revalued building cannot have additions', 'Took the revaluation for the only change.', 'It explains ₹ 8,00,000 of the rise. The rest was added.'),
    ],
    why: '12,00,000 − 8,00,000 = ₹ 4,00,000.',
  },
  {
    stem: 'Investments fell from ₹ 9,00,000 to ₹ 7,00,000. They are carried at cost, none were bought, and those sold brought a loss of ₹ 30,000 charged to profit. What are the two entries in the cash flow statement?',
    correct: '₹ 30,000 added to profit, and ₹ 1,70,000 received under investing',
    wrong: [
      err('₹ 30,000 added to profit, and ₹ 2,00,000 received under investing', 'Took the cost as the price.', 'They were sold ₹ 30,000 below cost.', true),
      err('₹ 30,000 taken off the profit, and ₹ 1,70,000 received under investing', 'Took a loss for a gain.', 'A loss has lowered the profit, so it is added back.'),
      err('Nothing in operating, and ₹ 2,30,000 received under investing', 'Added the loss to the cost.', 'A loss means that less than the cost came in.'),
    ],
    why: 'Cost of those sold: 9,00,000 − 7,00,000 = ₹ 2,00,000. Price: 2,00,000 − 30,000 = ₹ 1,70,000.',
  },
  {
    stem: 'Fire destroyed a machine with a book value of ₹ 3,00,000. The insurer paid ₹ 2,40,000 in the same year. The company treats the fire as extraordinary, and the statement starts from profit before tax and before extraordinary items. How is the claim shown under AS 3?',
    correct: '₹ 2,40,000 received, as an extraordinary item under investing',
    wrong: [
      err('₹ 2,40,000 received, as an extraordinary item under operating', 'Put every insurance claim under operating.', 'The claim takes the place of a machine, so it belongs with the sale of plant. A claim for lost stock would be operating.', true),
      err('₹ 3,00,000 received under investing', 'Took the book value as the claim.', 'Only what the insurer paid is cash.'),
      err('A payment of ₹ 60,000 under investing', 'Took the loss for a payment.', 'The loss of ₹ 60,000 is a charge without cash.'),
    ],
    why: 'AS 3 places each extraordinary flow in the group to which it belongs, and discloses it separately.',
  },
  {
    stem: 'Plant is shown net of depreciation. It rose from ₹ 40,00,000 to ₹ 46,00,000, the depreciation of the year was ₹ 5,00,000, and nothing was sold. Interest of ₹ 80,000 paid on a loan for the plant was included in its cost under AS 16. What did the company pay the suppliers for plant?',
    correct: '₹ 10,20,000, as the interest is shown apart from the plant',
    wrong: [
      err('₹ 11,00,000, as the interest went into the cost of the plant', 'Took the interest as a payment to the suppliers of the plant.', 'The lender received it. AS 3 wants interest paid to be shown separately, even if it was added to the cost.', true),
      err('₹ 6,00,000, as this is the rise in the balance', 'Forgot the depreciation.', 'Depreciation lowered the balance, so more was added than the rise shows.'),
      err('₹ 11,80,000, as the interest is paid on top of the plant', 'Added the interest to a sum that holds it.', 'The additions of ₹ 11,00,000 already include it.'),
    ],
    why: 'Additions: 46,00,000 + 5,00,000 − 40,00,000 = ₹ 11,00,000. Less interest of ₹ 80,000.',
  },
  {
    stem: 'A company bought a business for ₹ 15,00,000 in cash. The business had plant of ₹ 9,00,000 and stock of ₹ 4,00,000, and goodwill was ₹ 2,00,000. How does its cash flow statement show the purchase?',
    correct: '₹ 15,00,000 paid under investing, on one line for the business',
    wrong: [
      err('₹ 11,00,000 paid under investing, and ₹ 4,00,000 for the stock under operating', 'Split the purchase by the kind of asset.', 'A business bought as a whole is one investing deal. The stock that came with it is kept out of the change in working capital.', true),
      err('₹ 13,00,000 paid under investing, with the goodwill left out', 'Left out the goodwill.', 'It is a part of the price and was paid in cash.'),
      err('₹ 9,00,000 paid under investing, with a note on the rest', 'Counted only the plant.', 'The whole price was paid in cash, so all of it is a flow of the year.'),
    ],
    why: 'AS 3 shows the purchase of a business separately, under investing. The notes give the total price and the part paid in cash.',
  },
  {
    stem: 'A company sold a car for ₹ 2,50,000 in March 2027. The buyer paid ₹ 1,00,000 at once and will pay the rest in May 2027. The gain of ₹ 40,000 is in the profit of 2026-27. What does the statement for 2026-27 show under investing?',
    correct: '₹ 1,00,000 received, and the rest next year',
    wrong: [
      err('₹ 2,50,000 received, as the sale was made this year', 'Followed the date of the sale and not of the cash.', '₹ 1,50,000 has not come in yet.', true),
      err('₹ 60,000 received, after taking off the gain', 'Took the gain off the wrong figure.', 'The gain is taken off the profit in operating activities, not off the cash received.'),
      err('Nothing, as the sale is not complete', 'Waited for the last rupee.', 'The first part came in this year.'),
    ],
    why: 'What the buyer still owes is not a trade receivable. It must be kept out of the change in working capital.',
  },
  {
    stem: 'A company makes a machine in its own workshop for its own use. It spent ₹ 5,00,000 in cash on material and wages for it, and all of this was added to the cost of plant. Where does the payment appear?',
    correct: 'Under investing, as money spent on a long-term asset',
    wrong: [
      err('Under operating, as material and wages are operating costs', 'Went by the kind of cost.', 'The profit did not bear these costs. They were spent to create an asset that will serve for years.', true),
      err('Nowhere, as the company bought nothing from outside', 'Overlooked that cash was paid.', 'Workers and suppliers of material were paid.'),
      err('Under operating and again under investing', 'Entered one payment twice.', 'Each rupee paid appears once.'),
    ],
    why: 'AS 3 includes payments for fixed assets that a company builds for itself under investing.',
  },
];
const plant = twoMarks(sceneTemplate({ id: 'A77.scenes-on-plant-and-investments', conceptId: 'c4', difficulty: 'complex', scenes: PLANT, hints: ['First find the cash that really moved. Then ask what the profit has felt.'], conventions: ['The company is a manufacturer and follows AS 3.'] }));

// ---------------------------------------------------------------- c5: shares, debentures and dividends

const CAPITAL: Fact[] = [
  fact('A bonus issue raises share capital but appears nowhere in the three groups.', 'A bonus issue is a financing receipt, because share capital rises.', 'Reserves became share capital, and nobody paid anything.'),
  fact('When debentures are converted into shares, neither a redemption nor an issue is shown as cash.', 'When debentures are converted into shares, a redemption is shown as paid and an issue as received.', 'The holders exchanged one claim for another, and no cash moved.'),
  fact('Securities premium received on an issue for cash is a part of the financing receipt.', 'Securities premium received on an issue for cash is an operating receipt.', 'The subscribers pay the premium for their shares.'),
  fact('A premium paid on redeeming preference shares is a part of the financing payment.', 'A premium paid on redeeming preference shares is an operating payment.', 'It is paid to those who provided capital.'),
  fact('A transfer to Capital Redemption Reserve is left out of the cash flow statement.', 'A transfer to Capital Redemption Reserve is a financing payment.', 'One reserve becomes another, and the bank balance is not touched.'),
  fact('Expenses paid on an issue of shares are a financing payment.', 'Expenses paid on an issue of shares are an investing payment.', 'They are a cost of raising capital, and they lower what the issue brings in.'),
  fact('Money returned to applicants for shares lowers the cash received from the issue.', 'Money returned to applicants for shares is an operating payment.', 'It is part of the financing deal with them.'),
  fact('Calls in arrear at the year-end have brought no cash yet.', 'Calls in arrear at the year-end are shown as received under financing.', 'Share capital is shown after deducting them for the same reason.'),
  fact('Shares bought back by the company are a financing payment.', 'Shares bought back by the company are an investing payment.', 'The company returns capital to its owners. It does not acquire an investment.'),
];
const capital = twoMarks(statementsTemplate({ id: 'A77.three-statements-on-capital-and-debt', conceptId: 'c5', difficulty: 'complex', about: 'shares, debentures and dividends in the cash flow statement', facts: CAPITAL, hints: ['Read each statement by itself: who paid whom?'] }));
const capitalTf = twoMarks(tfTemplate({ id: 'A77.tf-shares-and-debentures', conceptId: 'c5', difficulty: 'easy', facts: CAPITAL, hints: ['Did money pass between the company and its shareholders or lenders?'] }));

// ---------------------------------------------------------------- c6: the direct method, and checking the statement

const direct = twoMarks(
  matchTemplate({
    id: 'A77.match-payment-and-its-working',
    conceptId: 'c6',
    difficulty: 'easy',
    intro: 'Under the direct method each line is worked out from an expense or income and its balances. Match the line with its working.',
    heads: ['Line', 'Working'],
    pairs: [
      ['Received from customers', 'Revenue less rise in trade receivables'],
      ['Paid to employees', 'Employee cost less rise in unpaid salaries'],
      ['Goods bought', 'Cost of goods sold plus rise in inventories'],
      ['Paid to suppliers of goods', 'Purchases less rise in trade payables'],
      ['Paid for rent and insurance', 'Expense plus rise in prepaid sums'],
      ['Income tax paid', 'Current tax less rise in provision for tax'],
      ['Interest paid', 'Finance cost less rise in interest accrued'],
      ['Rent received from tenants', 'Rent income plus rise in rent received in advance'],
    ],
    hints: ['A rise in what is owed keeps cash in. A rise in what is paid ahead takes cash out.'],
  }),
);

const CHECKS: Fact[] = [
  fact('The direct method and the indirect method differ only in the operating group.', 'The direct method and the indirect method differ in all three groups.', 'Investing and financing are shown in the same way under both.'),
  fact('Depreciation never appears in operating activities under the direct method.', 'Depreciation is added in operating activities under the direct method.', 'The direct method lists receipts and payments, and depreciation is neither.'),
  fact('A rise in an operating current asset lowers operating cash.', 'A rise in an operating current asset raises operating cash.', 'More money is tied up in stock or with customers.'),
  fact('A sum entered on the wrong side makes the closing cash wrong by twice that sum.', 'A sum entered on the wrong side makes the closing cash wrong by that sum once.', 'It has to be taken out of one side and then put on the other.'),
  fact('A change in the exchange rate on foreign cash is shown after the three groups.', 'A change in the exchange rate on foreign cash is shown under financing.', 'It is not a flow of cash, but opening and closing cash agree only with it.'),
  fact('The parts of cash and cash equivalents are listed and agreed with the Balance Sheet.', 'The parts of cash and cash equivalents need not be listed if the total is right.', 'AS 3 asks for the parts and for a reconciliation with the Balance Sheet.'),
  fact('Major classes of investing receipts and payments are shown gross.', 'Investing receipts and payments may always be shown as one net figure.', 'Netting is allowed only in the few cases that AS 3 names.'),
  fact('A bank deposit for two years is outside cash and cash equivalents.', 'A bank deposit for two years is a part of cash and cash equivalents.', 'It has a long maturity, so placing it is an investing payment.'),
];
const checking = twoMarks(factTemplate({ id: 'A77.true-method-and-checks', conceptId: 'c6', difficulty: 'easy', about: 'the two methods and the final check', facts: CHECKS, hints: ['Think of the order of the statement, from operating cash to closing cash.'] }));

export const wordTemplates: Template[] = [way, account, adjust, useOf, plant, capital, capitalTf, direct, checking];
