/**
 * F27 word templates: forms of bank credit, what bank finance rests on, the parties and terms of commercial paper, and
 * credit for exporters. Limits that the Reserve Bank may change (sizes, shares, ratings, days) are left out on purpose.
 */
import type { Template } from '../api';
import { cat, classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F23.shared';

type Form = 'cc' | 'bill' | 'lc' | 'bg';
const forms = classifyTemplate<Form>({
  id: 'F27.which-bank-facility',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    cc: cat('Cash credit', 'The company draws and repays as it likes up to a limit, against stocks and debtors.'),
    bill: cat('Bill discounting', 'The bank pays a bill before its due date and keeps the interest.'),
    lc: cat('Letter of credit', 'The bank promises to pay a seller when the agreed documents arrive.'),
    bg: cat('Bank guarantee', 'The bank promises to pay only if its customer fails to do what was agreed.'),
  },
  ask: 'Which bank facility is this?',
  hints: ['Does the bank lend money today, or does it give a promise?'],
  items: [
    item('A mill draws up to ₹ 80 lakh against its stocks and pays interest on the balance of each day.', 'cc', 'bill', 'Drawing and repaying freely up to a limit is its mark.'),
    item('A trader’s account may be overdrawn against goods that are pledged or charged to the bank, and sales receipts bring the balance down.', 'cc', 'lc', 'The balance goes up and down with the trade.'),
    item('A maker of bags has a limit that is worked out again each month from its stocks and debtors.', 'cc', 'bg', 'The monthly limit is the drawing power of such an account.'),
    item('A seller hands a buyer’s 90-day acceptance to the bank and gets the money today, less interest.', 'bill', 'cc', 'The bank buys a claim before it is due.'),
    item('The bank pays ₹ 9,80,000 now for a claim of ₹ 10,00,000 that a customer will pay in three months.', 'bill', 'bg', 'The difference is the interest for the three months.'),
    item('A supplier turns the accepted drafts of its customers into cash, one by one, as it needs money.', 'bill', 'lc', 'Each draft is sold to the bank before its date.'),
    item('A bank in Pune promises a seller in Japan to pay once the shipping papers are in order.', 'lc', 'bg', 'Payment against documents is the normal way here, and not only if the buyer fails.'),
    item('An importer unknown to the seller gets goods on credit, as a bank stands ready to pay against documents.', 'lc', 'bill', 'The promise of the bank takes the place of trust in the buyer.'),
    item('A supplier ships goods because the buyer’s bank has undertaken to pay on the bill of lading.', 'lc', 'cc', 'The bank pays when the documents arrive.'),
    item('A bank will pay a city council if a builder leaves the road half finished.', 'bg', 'lc', 'The bank pays only if the builder fails.'),
    item('A contractor gets an advance from a customer, and a bank promises to repay it if the work is never done.', 'bg', 'bill', 'The promise comes into play only on a failure.'),
    item('In place of a cash deposit for a tender, a company hands in a paper by which its bank would pay if it backs out.', 'bg', 'cc', 'No money moves unless the company backs out.'),
  ],
});

type Export = 'pack' | 'buy' | 'coll' | 'back';
const exportForms = classifyTemplate<Export>({
  id: 'F27.which-export-credit',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    pack: cat('Packing credit', 'This is a loan before shipment, to buy, make and pack the goods.'),
    buy: cat('Purchase or discount of an export bill', 'The bank pays for the bill after shipment and collects from the buyer.'),
    coll: cat('Advance against a bill sent for collection', 'The bank only collects the bill, but lends a part of it meanwhile.'),
    back: cat('Advance against export incentives', 'The bank lends against money that the government owes the exporter.'),
  },
  ask: 'Which form of export credit is this?',
  hints: ['Have the goods been shipped?', 'Who owes the money that the bank looks to?'],
  items: [
    item('A bank lends to a garment maker on the strength of a firm order, so that cloth can be bought.', 'pack', 'buy', 'The goods have not been made yet.'),
    item('A spice exporter gets money to clean, grade and box the goods before the ship sails.', 'pack', 'coll', 'The work is done before shipment.'),
    item('A letter of credit from abroad is shown to a bank, which then finances the making of the goods.', 'pack', 'back', 'The letter is the support for a loan that is given before shipment.'),
    item('The goods have sailed. The bank pays for a draft at sight and takes over the shipping papers.', 'buy', 'pack', 'The bank has bought the draft.'),
    item('A draft due 60 days after sight is turned into cash at once, less interest for the 60 days.', 'buy', 'coll', 'The bank pays now and gets the money from the buyer later.'),
    item('The bank takes over a 90-day draft on a buyer in Kenya and credits the exporter on the same day.', 'buy', 'back', 'The exporter has the money although the buyer pays later.'),
    item('The bank sends the draft abroad for payment and, while everyone waits, lends 70% of its value.', 'coll', 'buy', 'The bank has not bought the draft. It lends against it.'),
    item('The exporter asks the bank only to collect the money from the buyer, but needs a part of it now.', 'coll', 'pack', 'The bank acts as collector and makes a part payment.'),
    item('A draft is out for collection, and the bank gives a loan that will be paid back when the buyer pays.', 'coll', 'back', 'The loan rests on the draft that is being collected.'),
    item('A refund of customs duty has been claimed by an exporter, and a bank lends against the claim.', 'back', 'coll', 'The refund will come from the government, not from the buyer.'),
    item('A bank bridges the months until an exporter receives duty drawback.', 'back', 'buy', 'Drawback is paid by the government.'),
    item('The buyer has paid, but a sum due to the exporter under a government scheme is still to come. The bank lends against it.', 'back', 'pack', 'What is still open is money from the government.'),
  ],
});

const BANK: Fact[] = [
  fact('Interest on cash credit is charged on the amount in use.', 'Interest on cash credit is charged on the whole limit.', 'The company pays for what it draws, day by day.'),
  fact('Bank borrowing is left out of current liabilities when the working capital gap is measured.', 'Bank borrowing is a current liability to be taken off when the working capital gap is measured.', 'The gap shows what the bank and long-term funds have to finance together.'),
  fact('Of the three Tandon methods, the first allows the most bank finance.', 'Of the three Tandon methods, the first allows the least bank finance.', 'It asks long-term funds for only a quarter of the gap.'),
  fact('With all of the finance of the second Tandon method used, the current ratio is about 1.33.', 'With all of the finance of the second Tandon method used, the current ratio is about 2.', 'Long-term funds cover 25% of current assets, so current liabilities are 75% of them.'),
  fact('Banks today set their own policy on how to assess working capital needs.', 'Banks today must assess every working capital need by the Tandon methods.', 'The Reserve Bank no longer prescribes one method for all.'),
  fact('As in December 2026, borrowers with fund-based working capital limits of ₹ 150 crore or more have to take at least 60% of them as a loan.', 'As in December 2026, borrowers with fund-based working capital limits of ₹ 150 crore or more may take all of them as cash credit.', 'The loan part makes the use of bank money steadier. Export credit and limits for bills on home sales are left out of the count.'),
  fact('Drawing power may be lower than the limit that the bank has granted.', 'Drawing power is the same as the limit that the bank has granted.', 'It follows the stocks and debtors of the month.'),
  fact('The turnover method starts from the sales that the borrower expects.', 'The turnover method starts from the fixed assets that the borrower owns.', 'A share of those sales is taken as the need for working capital.'),
  fact('A margin on stocks means that the bank lends less than their value.', 'A margin on stocks means that the bank lends more than their value.', 'The margin protects the bank if the stocks have to be sold cheaply.'),
  fact('Money that is needed all year round is better raised from long-term sources than from month to month.', 'Money that is needed all year round is better raised from month to month than from long-term sources.', 'A lender may refuse to renew a short loan while the need goes on.'),
  fact('Supplier credit finances part of current assets without a visible rate of interest.', 'Supplier credit finances part of current assets at a rate fixed by the bank.', 'Its cost shows only when a cash discount is given up.'),
];

const PAPER: Fact[] = [
  fact('Commercial paper is an unsecured promise to pay.', 'Commercial paper is a loan secured by a charge on stocks.', 'The investor relies on the name and the rating of the issuer.'),
  fact('Commercial paper is issued at a discount on its face value.', 'Commercial paper is issued at its face value and carries a coupon.', 'The investor pays less now and gets the full value on the due date.'),
  fact('The issuer needs a credit rating for its commercial paper.', 'The issuer needs no credit rating for its commercial paper.', 'As there is no security, investors want an outside view of the risk.'),
  fact('An issuing and paying agent stands between the issuer and the investors.', 'The issuer of commercial paper pays each investor without any agent.', 'The agent checks the papers of the issue and makes the payments.'),
  fact('A bank may invest in commercial paper but not underwrite the issue.', 'A bank has to underwrite each issue of commercial paper.', 'The rules bar underwriting, so that the risk stays with those who choose to invest.'),
  fact('Money from commercial paper is normally meant for current assets and running costs.', 'Money from commercial paper is normally meant for land and buildings.', 'It has to be repaid within a year, long before a building pays for itself.'),
  fact('Commercial paper adds a source of funds, but does not lower the need to repay on the date.', 'Commercial paper may be left unpaid on its date without any harm.', 'A default is known in the market at once, and closes this source.'),
  fact('For a very short paper, issue costs raise the yearly cost more than for a longer one.', 'For a very short paper, issue costs raise the yearly cost less than for a longer one.', 'The same costs are spread over fewer days.'),
  fact('As in December 2026, commercial paper has to run for at least seven days.', 'As in December 2026, commercial paper has to run for at least six months.', 'The Reserve Bank allows any life from seven days to one year.'),
  fact('As in December 2026, commercial paper is issued in units of ₹ 5 lakh or its multiples.', 'As in December 2026, commercial paper is issued in units of ₹ 1,000 or its multiples.', 'It is a market for large investors.'),
  fact('Commercial paper falls due within a year.', 'Commercial paper runs for five years or more.', 'It belongs to the money market, where only short money is raised.'),
  fact('Buyers of commercial paper may sell it to others before it falls due.', 'Buyers of commercial paper have to keep it until it falls due.', 'It can be transferred, though the market is thin at times.'),
];

const CHOICES: Scene[] = [
  scene('A toy maker needs ₹ 90 lakh from August to October and almost nothing in the other months. Which source fits best?', 'Cash credit, used and repaid with the season', [
    ['A ten-year loan for the peak of the season', 'Took long money for a short need.', 'For nine months the loan would lie idle, and interest would go on.'],
    ['A new issue of equity shares in every August', 'Took a dear and slow source.', 'Shares stay for good, and an issue takes months.'],
    ['Selling the moulds before the season begins', 'Sold what the season needs.', 'Without moulds there are no toys to sell.'],
  ], 'Interest runs only while the money is in use, and the sales of the season repay it.'),
  scene('A large, highly rated company needs ₹ 50 crore for three months. Investors would take less interest than its bank does. What should it look at first?', 'An issue of commercial paper', [
    ['An issue of preference shares', 'Took a long source for three months.', 'Such shares run for years.'],
    ['A letter of credit from its bank', 'Took a promise for money.', 'A letter of credit helps to buy goods. It brings in no cash.'],
    ['The turnover method for small units', 'Took a rule for a source.', 'It is a way to work out a limit for a small borrower.'],
  ], 'A strong name can borrow straight from the money market for a few months.'),
  scene('A small firm with uneven records asks for its first working capital limit. Why may the turnover method suit it?', 'It needs only a sales figure that can be believed', [
    ['It lends the whole of the working capital need', 'Forgot the firm’s own share.', 'A least share has to come from the owners.'],
    ['It makes any security for the bank needless', 'Mixed up size and security.', 'The method sets the size of the limit, not its security.'],
    ['It leads to a higher limit in every case', 'Expected the most from it.', 'A firm with a long cycle may get more by a detailed study.'],
  ], 'The need is taken as a share of expected sales, so no forecast of stocks and debtors is called for.'),
  scene('A paper mill’s creditors have grown from ₹ 60 lakh to ₹ 95 lakh, with no change in its current assets. What happens to its bank finance by the second Tandon method?', 'It falls by ₹ 35 lakh', [
    ['It rises by ₹ 35 lakh', 'Turned the effect round.', 'Suppliers now finance more, so less is left for the bank.'],
    ['It stays as it was, as assets have not changed', 'Looked at the assets only.', 'Other current liabilities are taken off in full.'],
    ['It falls by 75% of ₹ 35 lakh', 'Used the first method.', 'By the second method, the 25% is taken on current assets, not on the gap.'],
  ], 'By the second method, bank finance = 75% of current assets − other current liabilities.'),
  scene('A bank asks a large borrower to take a part of its limit as a loan for a fixed time. Why does the bank want this?', 'It can plan its money better than with cash credit', [
    ['It earns interest on money that it does not lend', 'Took a loan for idle money.', 'The loan is paid out in full, and that is why it earns.'],
    ['It no longer has to look at stocks and debtors', 'Mixed up form and security.', 'The bank still watches the business.'],
    ['It turns the loan into shares after a year', 'Mixed it up with a convertible loan.', 'A working capital loan is repaid or renewed.'],
  ], 'With cash credit, the borrower decides each day how much is drawn, and the bank must keep money ready. A loan part ends that for a share of the limit.'),
  scene('Goods are shipped to Egypt on 10 November 2026 and invoiced in dollars. By the rules as in December 2026, by when must the money be in India, unless the bank gives more time?', 'By 10 August 2027', [
    ['By 10 February 2028', 'Used the fifteen months of an earlier rule.', 'From 1 October 2026 the period is nine months.'],
    ['By 10 November 2027', 'Used the period for sales in rupees.', 'Twelve months are allowed if the export is invoiced or settled in rupees.'],
    ['By 10 May 2027', 'Took six months.', 'The period is longer than that.'],
  ], 'The exporter has nine months from the date of shipment. The bank may extend the time if it accepts the reason for a delay.'),
  scene('All the working capital that banks lend to a steel company is a cash credit limit of ₹ 200 crore. By the rules as in December 2026, how much of it, at the least, has to be a loan?', '₹ 120 crore', [
    ['₹ 80 crore', 'Gave the part that may stay as cash credit.', 'At least 60% has to be a loan, and up to 40% may be cash credit.'],
    ['₹ 30 crore', 'Took 60% of the part above ₹ 150 crore.', 'Once the limit is ₹ 150 crore or more, the share is taken on all of it.'],
    ['Nothing', 'Left out the rule for large borrowers.', 'It applies from ₹ 150 crore of fund-based working capital limits.'],
  ], 'From ₹ 150 crore of such limits, at least 60% is a loan: 60% of ₹ 200 crore.'),
  scene('A company takes packing credit for an export order, but sells the goods in its own country. What is the likely result?', 'It loses the terms meant for exporters', [
    ['Nothing changes, as the goods have been sold', 'Looked at the sale and not at its place.', 'The credit was given for an export.'],
    ['The credit turns into a gift of the government', 'Mixed up a loan and a grant.', 'A loan has to be repaid in any case.'],
    ['The foreign buyer has to repay the credit', 'Charged the wrong party.', 'The company borrowed, not the buyer.'],
  ], 'The credit is tied to shipment. Without it, a bank may charge its normal rate from the first day, and more.'),
  scene('Investors hold back from the money market for some weeks. Which company is hit hardest?', 'One that has to renew its paper every month', [
    ['One that has a five-year loan just drawn', 'Chose a company with safe funds.', 'Its lender cannot ask for the money next month.'],
    ['One that has an unused cash credit limit', 'Chose a company with a reserve.', 'It can draw on the limit when it needs money.'],
    ['One that sells for cash and has no debt', 'Chose a company without lenders.', 'It does not depend on the money market.'],
  ], 'Short money has to be found again and again. If nobody buys the new paper, the old one still falls due.'),
  scene('Which of these does a bank not accept as a reason to lend more by the third Tandon method?', 'A larger core that is always in the business', [
    ['A larger peak of stocks before a festival', 'Took a passing rise for a core.', 'It is above the core, so 75% of it counts.'],
    ['A lower sum owed to suppliers than before', 'Missed the effect of supplier credit.', 'Less from suppliers leaves more to the bank.'],
    ['A rise of debtors in the busy months', 'Took a passing rise for a core.', 'It is above the core, so 75% of it counts.'],
  ], 'By the third method, long-term funds have to pay for the whole core, so a larger core brings no bank finance.'),
];

export const wordTemplates: Template[] = [
  ...[
    forms,
    exportForms,
    factTemplate({ id: 'F27.true-bank-finance', conceptId: 'c1', difficulty: 'easy', about: 'finance for working capital', facts: BANK, hints: ['What does each source rest on, and for how long is the money needed?'] }),
    matchTemplate({
      id: 'F27.match-parts-of-a-paper-issue',
      conceptId: 'c6',
      difficulty: 'medium',
      intro: 'Match each word used for commercial paper with its meaning.',
      heads: ['Word', 'Meaning'],
      hints: ['Some are people or firms, and some are sums or times.'],
      pairs: [
        ['Issuer', 'The company that borrows'],
        ['Investor', 'The one who pays now and is repaid later'],
        ['Issuing and paying agent', 'The bank that checks the issue and handles the payments'],
        ['Rating agency', 'The firm that gives an opinion on the risk'],
        ['Face value', 'The sum that is repaid on the due date'],
        ['Discount', 'The gap between the sum paid now and the sum repaid'],
        ['Tenor', 'The time from issue to repayment'],
        ['Yield', 'The investor’s income, as a yearly rate on the money put in'],
        ['Default', 'Failure to repay on the due date'],
      ],
    }),
    statementsTemplate({ id: 'F27.three-statements-paper', conceptId: 'c6', difficulty: 'complex', about: 'commercial paper', facts: PAPER, hints: ['What does the investor rely on, and for how long?'] }),
    sceneTemplate({ id: 'F27.which-source-fits', conceptId: 'c4', difficulty: 'medium', scenes: CHOICES, hints: ['How long is the money needed, and who offers it for that time?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F27.tf-bank-finance', conceptId: 'c2', difficulty: 'easy', facts: BANK, hints: ['What does each source rest on, and for how long is the money needed?'] }),
];
