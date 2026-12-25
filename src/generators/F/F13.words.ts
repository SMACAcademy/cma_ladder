/** F13 word templates: flow or no flow, the way each item is treated, tax and dividend on either basis, and funds beside cash. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F10.shared';

const FLOW = {
  source: { label: 'A source of funds', means: 'Working capital grows when a long-term item brings in a current asset or clears a current liability.' },
  use: { label: 'An application of funds', means: 'Working capital shrinks when a current asset is given up for a long-term item, or for a payment to the owners.' },
  current: { label: 'No flow: only current items change', means: 'One current item takes the place of another, so their total is the same.' },
  long: { label: 'No flow: only long-term items change', means: 'One long-term item takes the place of another, and working capital does not feel it.' },
} as const;

const flow = classifyTemplate({
  id: 'F13.flow-or-no-flow',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: FLOW,
  ask: 'Funds mean working capital. What is this deal?',
  hints: ['Is each side of the deal a current item or a long-term item?'],
  items: [
    item('Equity shares are issued for cash.', 'source', 'long', 'Cash is current and share capital is not.'),
    item('Old machinery is sold on two months’ credit.', 'source', 'current', 'Debtors are current and machinery is not. Funds flow though no cash has come in.'),
    item('A supplier accepts equity shares in full payment of what is owed for goods.', 'source', 'long', 'A current liability goes, and share capital takes its place.'),
    item('A five-year loan is taken, and the money is put into the bank.', 'source', 'current', 'The bank balance is current and the loan is not.'),
    item('Debentures are redeemed in cash.', 'use', 'long', 'Cash goes down and a long-term debt is cleared.'),
    item('A building is bought, and a cheque is given.', 'use', 'current', 'A current asset turns into a fixed one.'),
    item('An interim dividend is paid.', 'use', 'current', 'Cash leaves and goes to the shareholders.'),
    item('Debtors pay what they owe.', 'current', 'source', 'Cash rises and debtors fall by the same sum.'),
    item('Goods are bought on one month’s credit.', 'current', 'use', 'Stock and creditors rise by the same sum.'),
    item('Bills payable are accepted for creditors.', 'current', 'use', 'One current liability becomes another.'),
    item('Debentures are turned into equity shares.', 'long', 'source', 'Both are long-term items.'),
    item('Land is bought, and shares are given in payment.', 'long', 'use', 'Land and share capital are both long-term items.'),
    item('Bonus shares are issued out of the general reserve.', 'long', 'source', 'Both belong to the owners’ funds.'),
  ],
});

const PLACE = {
  add: { label: 'Added to the profit, to find funds from operations', means: 'This is for a charge that lowered the profit without using working capital in trading.' },
  less: { label: 'Taken off the profit, to find funds from operations', means: 'This is for an income that did not come from trading, or that brought in no funds.' },
  source: { label: 'Shown by itself among the sources', means: 'This is for long-term money raised and for the price of long-term assets sold.' },
  use: { label: 'Shown by itself among the applications', means: 'This is for long-term assets bought, long-term debts repaid, and payments to the owners.' },
} as const;

const place = classifyTemplate({
  id: 'F13.place-of-the-item',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: PLACE,
  ask: 'Provisions for tax and dividend are not treated as current liabilities. Where does this item go in a fund flow statement that starts from net profit?',
  hints: ['Has the profit already felt this item?'],
  items: [
    item('Depreciation charged on the factory', 'add', 'use', 'It lowered the profit, and working capital did not feel it.'),
    item('Loss on the sale of a machine', 'add', 'less', 'It lowered the profit, and it is not a trading loss.'),
    item('Goodwill written off', 'add', 'use', 'It lowered the profit without any payment.'),
    item('Provision for tax made this year', 'add', 'use', 'On this basis it is money set aside. Funds move when the tax is paid.'),
    item('Profit on the sale of investments', 'less', 'source', 'It raised the profit, but the whole price is shown by itself.'),
    item('Extra depreciation of earlier years, written back to profit', 'less', 'add', 'It raised the profit, but no funds came in.'),
    item('Price received for an old truck', 'source', 'less', 'The whole price brought in working capital.'),
    item('Premium received on new shares', 'source', 'add', 'It came in with the shares and never touched the profit.'),
    item('Tax paid this year', 'use', 'add', 'On this basis the payment uses funds.'),
    item('Preference shares redeemed', 'use', 'less', 'Long-term capital was paid back.'),
    item('Machine bought and paid for', 'use', 'add', 'Working capital turned into a fixed asset. The profit did not feel it.'),
  ],
});

const BASIS_FACTS: Fact[] = [
  fact('If the tax provision is a current liability, it appears in the schedule of working capital.', 'If the tax provision is a current liability, its payment appears among the applications of funds.', 'The payment lowers cash and a current liability alike, so no funds flow.'),
  fact('If the tax provision is not a current liability, the tax paid is an application of funds.', 'If the tax provision is not a current liability, it appears in the schedule of working capital.', 'The provision stays outside working capital, so the payment takes funds out.'),
  fact('If the dividend provision is a current liability, making it lowers funds from operations.', 'If the dividend provision is a current liability, it is added back to find funds from operations.', 'Current liabilities have risen, so working capital has already fallen.'),
  fact('The two ways of treating a tax provision give different changes in working capital.', 'The change in working capital is the same whichever way a tax provision is treated.', 'On one basis the provision is part of working capital, and on the other it is not.'),
  fact('On either basis, the sources less the applications agree with the change in working capital.', 'Only when the tax provision is current do the sources less the applications agree with the schedule.', 'The statement and the schedule move together as long as one basis is used all through.'),
  fact('A transfer to general reserve is added back on either basis.', 'A transfer to general reserve is added back only if tax is a current liability.', 'A reserve belongs to the owners and is never a current liability.'),
  fact('The basis chosen for tax and dividend should be stated in the answer.', 'The basis chosen for tax and dividend need not be stated, as it changes nothing.', 'It changes the schedule, the funds from operations and the list of applications.'),
  fact('Under AS 4, a dividend proposed after the balance sheet date is not a liability on that date.', 'Under AS 4, a dividend proposed after the balance sheet date is a liability on that date.', 'Exam questions may still print a provision for dividend. Then follow what the question says of it.'),
];

const COMPARE_FACTS: Fact[] = [
  fact('A fund flow statement explains the change in working capital.', 'A fund flow statement explains the change in the cash balance.', 'The change in cash is the subject of a cash flow statement.'),
  fact('A credit sale at a profit raises funds before it raises cash.', 'A credit sale at a profit raises cash before it raises funds.', 'Debtors are part of working capital from the day of the sale.'),
  fact('Working capital can rise in a year in which cash falls.', 'If working capital rises in a year, cash must rise too.', 'Stock or debtors may have grown by more than cash has fallen.'),
  fact('No accounting standard in force asks companies to publish a fund flow statement.', 'AS 3 asks companies to publish a fund flow statement beside the cash flow statement.', 'AS 3 and Ind AS 7 deal with cash flows. Fund flow is a tool for managers and lenders.'),
  fact('A fund flow statement suits a study of long-term financing.', 'A fund flow statement suits the planning of next week’s payments.', 'It shows whether long-term uses were met by long-term money. Payments of a week need a cash forecast.'),
  fact('A cash flow statement sorts flows into operating, investing and financing.', 'A fund flow statement sorts flows into operating, investing and financing.', 'A fund flow statement lists sources and applications.'),
  fact('Collecting old debts changes cash but not funds.', 'Collecting old debts changes funds but not cash.', 'Debtors and cash are both part of working capital.'),
  fact('A fund flow statement is built from two balance sheets and some notes of the year.', 'A fund flow statement is built from the cash book alone.', 'Changes in the long-term items are its raw material.'),
  fact('Long-term assets bought with short-term credit weaken working capital.', 'Long-term assets bought with short-term credit strengthen working capital.', 'A current liability rises and no current asset comes in.'),
];

const pairs = matchTemplate({
  id: 'F13.match-the-change-and-its-meaning',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Funds mean working capital. Match each event with what it does in the schedule of changes in working capital.',
  heads: ['Event', 'In the schedule'],
  pairs: [
    ['Debtors rise', 'A rise in a current asset: working capital up'],
    ['Creditors rise', 'A rise in a current liability: working capital down'],
    ['Bills payable fall', 'A fall in a current liability: working capital up'],
    ['Stock falls', 'A fall in a current asset: working capital down'],
    ['Plant rises', 'Not in the schedule: a fixed asset'],
    ['General reserve rises', 'Not in the schedule: part of the owners’ funds'],
    ['Debentures fall', 'Not in the schedule: a long-term debt'],
  ],
  hints: ['First ask whether the item is current.'],
});

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A fund flow statement shows: plant bought ₹ 60 lakh, funds from operations ₹ 22 lakh, no new shares or loans, and a fall in working capital of ₹ 38 lakh. What should worry the board?',
    correct: 'Long-term plant has been paid for largely out of short-term money',
    wrong: [
      w('Operations have used up more funds than they have brought in this year', 'Misread the funds from operations.', 'They are a source of ₹ 22 lakh.', true),
      w('Plant has been bought although the company had no use for it at all', 'Went beyond the statement.', 'Nothing in it speaks of the need for the plant.'),
      w('Working capital has fallen because customers have not paid their bills', 'Named a cause that cannot lower working capital.', 'Unpaid bills are debtors, which are part of working capital.'),
    ],
    why: 'Plant earns its cost back over years, while creditors want their money in weeks. A long-term loan or shares would have matched the use.',
  },
  {
    stem: 'Funds from operations of a trader were ₹ 30 lakh, and working capital rose by ₹ 25 lakh. Yet the bank balance turned into an overdraft. There is no mistake. Where did the money go?',
    correct: 'Into more stock and debtors, which count as funds but not as cash',
    wrong: [
      w('Into depreciation, which takes money out of the business each year', 'Took depreciation for a payment.', 'It moves neither funds nor cash.', true),
      w('Into creditors, who by the end of the year were owed much more', 'Turned the effect round.', 'Owing more keeps cash in the business.'),
      w('Into bonus shares, which were issued to the present shareholders', 'Named a deal that moves no money.', 'Reserves turn into capital, and nothing is paid.'),
    ],
    why: 'Funds are wider than cash. When cash falls and working capital rises, the other current assets must have grown.',
  },
  {
    stem: 'A company issued shares for ₹ 80 lakh. In the same year it bought no assets and repaid no loans, and its funds from operations were −₹ 50 lakh. Working capital rose by ₹ 30 lakh. What is the fairest reading?',
    correct: 'New capital covered a trading loss, so the rise will not last',
    wrong: [
      w('Working capital rose, so the company is stronger than a year ago', 'Looked at the last line only.', 'Without the shares it would have fallen by ₹ 50 lakh.', true),
      w('The shares were wasted, as no new asset has been bought with them', 'Judged without asking what the money did.', 'It kept the company able to pay. The trouble lies in operations.'),
      w('Operations paid for the shares, which is why their figure is negative', 'Mixed up source and use.', 'Shares bring money in. Operations used it.'),
    ],
    why: 'Shareholders’ money went into losses. If operations go on using funds, more capital will be needed.',
  },
  {
    stem: 'A trainee’s schedule shows a rise in working capital of ₹ 9 lakh. Sources less applications in the statement come to ₹ 5 lakh. The tax provision rose by ₹ 4 lakh, and it was left out of the schedule. In the statement it was not added back, and no tax payment is shown. What is wrong?',
    correct: 'The schedule takes tax as long-term, and the statement as current',
    wrong: [
      w('Both take tax as long-term, so the gap must be in some other item', 'Read the statement wrongly.', 'If tax were long-term there, the provision would be added back and the payment shown.', true),
      w('Both take tax as current, so the gap must be in some other item', 'Read the schedule wrongly.', 'If tax were current there, its rise would be in the schedule.'),
      w('Nothing is wrong, as the two results rest on different definitions', 'Accepted a mismatch.', 'The two parts must agree. One basis has to run through both.'),
    ],
    why: 'With the tax provision in the schedule, the rise is 9 − 4 = ₹ 5 lakh, and the two parts agree.',
  },
  {
    stem: 'Two firms each raised working capital by ₹ 40 lakh. The first did it from operations. The second sold its only factory building and now rents it. Which comment is soundest?',
    correct: 'The first can repeat it, while the second has sold what it had once',
    wrong: [
      w('Both are equally sound, as working capital rose by the same sum', 'Looked at the total and not at the source.', 'One source comes back every year, and the other is gone.', true),
      w('The second is sounder, as selling a building brings cash at once', 'Took speed for strength.', 'From now on it has rent to pay and no building.'),
      w('Neither figure means much, as a sale of assets is not a source', 'Got the rule wrong.', 'The price of a fixed asset is a source of funds.'),
    ],
    why: 'What counts is where the funds came from. Funds from operations show earning power.',
  },
  {
    stem: 'A bank gave a three-year loan “for new machines”. The fund flow statement of the year shows the loan as a source. The applications are a large dividend and the repayment of a director’s long-term loan. No machines were bought. What should the banker conclude?',
    correct: 'The loan was used for another purpose than the one agreed',
    wrong: [
      w('The loan was not received, as no machine is shown as a use', 'Judged the source by the use.', 'The statement does show the loan among the sources.', true),
      w('The loan is safe, as sources and applications are in balance', 'Took a balanced statement for good news.', 'Every fund flow statement balances with the change in working capital.'),
      w('The machines were left out, as they are not a flow of funds', 'Got the rule wrong.', 'Machines that are paid for are an application of funds.'),
    ],
    why: 'This is what lenders use the statement for: it shows where long-term money went.',
  },
  {
    stem: 'A company’s profit was ₹ 12 lakh and its funds from operations ₹ 45 lakh. Depreciation explains the gap. The board wants to pay ₹ 40 lakh as dividend, “since the funds are there”. What is the best advice?',
    correct: 'Pay less, as part of these funds is needed to replace the machines',
    wrong: [
      w('Pay it, as funds from operations show how much profit was earned', 'Took funds for profit.', 'The profit was ₹ 12 lakh. The rest is the wear of the machines.', true),
      w('Pay it, as depreciation is a source of funds that comes every year', 'Took a charge for a source.', 'Depreciation brings in nothing. It is only added back.'),
      w('Pay nothing, as funds from operations are never free for dividends', 'Went too far.', 'Dividends are often paid out of them, once other needs are met.'),
    ],
    why: 'If all of it is paid out, there will be no money when the machines wear out.',
  },
  {
    stem: 'Working capital of a growing shop fell by ₹ 6 lakh in the year. The shop now sells for cash only and turns its stock faster. Funds from operations are strong, and a long lease was bought with them. Which reading is best?',
    correct: 'The shop needs less working capital now, so the fall may be healthy',
    wrong: [
      w('The shop is failing, as a fall in working capital is always a danger', 'Used one rule for every case.', 'Less is tied up in stock and debtors, and sales are growing.', true),
      w('The shop has made a loss, as only a loss can lower working capital', 'Forgot the long-term uses.', 'A lease was bought. Operations brought funds in.'),
      w('The shop has hidden a loan, as funds from operations are too strong', 'Suspected without a reason.', 'A loan would be a source and would raise working capital.'),
    ],
    why: 'Cash sales leave no debtors, and a faster turnover needs less stock. Check only that bills due soon can still be met.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    flow,
    place,
    pairs,
    factTemplate({ id: 'F13.true-tax-and-dividend', conceptId: 'c4', difficulty: 'medium', about: 'provisions for tax and dividend in a fund flow statement', facts: BASIS_FACTS, hints: ['Ask whether the provision is inside working capital or outside it.'] }),
    factTemplate({ id: 'F13.true-funds-and-cash', conceptId: 'c7', difficulty: 'easy', about: 'fund flow and cash flow', facts: COMPARE_FACTS, hints: ['Funds are wider than cash.'] }),
    statementsTemplate({ id: 'F13.three-statements-funds', conceptId: 'c7', difficulty: 'complex', about: 'the flow of funds', facts: [...COMPARE_FACTS.slice(1), ...BASIS_FACTS.slice(0, 4)], hints: ['Take each statement by itself.'] }),
    sceneTemplate({ id: 'F13.reading-the-statement', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['Were long-term uses met by long-term money?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F13.tf-funds', conceptId: 'c2', difficulty: 'easy', facts: COMPARE_FACTS.slice(0, 8).concat(BASIS_FACTS.slice(5, 6)), hints: ['What is inside working capital, and what is outside it?'] }),
];
