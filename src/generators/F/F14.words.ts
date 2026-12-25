/** F14 word templates: the three groups for each kind of enterprise, what the indirect method adds and takes off, AS 3 beside Ind AS 7, and reading the pattern of flows. */
import type { Template } from '../api';
import { classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, money, pickCompany, rupees, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, val, type Fact, type Scene } from './F10.shared';

const GROUPS = {
  operating: { label: 'Operating activities', means: 'Operating flows come from the main business that earns the revenue.' },
  investing: { label: 'Investing activities', means: 'Investing flows buy or sell long-term assets and investments, or are a return on them.' },
  financing: { label: 'Financing activities', means: 'Financing flows change share capital or borrowings, or reward those who gave the money.' },
  none: { label: 'Not shown in any group', means: 'A deal stays out if no cash moves, or if cash only turns into a cash equivalent.' },
} as const;

const maker = classifyTemplate({
  id: 'F14.group-for-a-manufacturer',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: GROUPS,
  ask: 'The company makes and sells pumps, and AS 3 applies. Where does this appear in its cash flow statement?',
  hints: ['Did cash move? If so, was it for the pumps, for long-term assets, or for those who finance the company?'],
  items: [
    item('It pays wages to its workers.', 'operating', 'financing', 'Making pumps is the main business.'),
    item('It pays income tax on its trading profit.', 'operating', 'financing', 'Tax is operating unless it can be linked to an investing or financing deal.'),
    item('It receives royalty and commission connected with its sales of pumps.', 'operating', 'investing', 'This is revenue from the main business.'),
    item('It pays interest on its debentures.', 'financing', 'operating', 'For a company that is not a financial enterprise, interest paid is a cost of raising money.'),
    item('It pays a dividend to its shareholders.', 'financing', 'operating', 'The dividend rewards those who gave the capital.'),
    item('It redeems preference shares out of its bank balance.', 'financing', 'investing', 'Share capital goes down.'),
    item('It receives a dividend on shares of another company.', 'investing', 'operating', 'It is a return on an investment. This company is not a financial enterprise.'),
    item('It receives interest on a two-year bank deposit.', 'investing', 'financing', 'It is a return on money invested.'),
    item('It buys a patent for its new pump.', 'investing', 'operating', 'A patent serves for many years, so it is a long-term asset.'),
    item('It sells an old lathe for cash.', 'investing', 'operating', 'The sale of a long-term asset is investing, whatever the profit or loss.'),
    item('It issues bonus shares to its shareholders.', 'none', 'financing', 'Reserves turn into capital, and no cash moves.'),
    item('It takes over a building and issues debentures to the seller in payment.', 'none', 'investing', 'No cash moves. The deal is described elsewhere in the accounts.'),
    item('It moves money from its current account into treasury bills due in 60 days.', 'none', 'investing', 'Cash has only become a cash equivalent, so the total is the same.'),
  ],
});

const lender = classifyTemplate({
  id: 'F14.group-for-a-finance-company',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: GROUPS,
  ask: 'The company’s main business is lending money and dealing in securities, and AS 3 applies. Where does this appear in its cash flow statement?',
  hints: ['Is this deal part of lending and dealing, or not?'],
  items: [
    item('It pays interest to its depositors.', 'operating', 'financing', 'Taking deposits is part of its main business.'),
    item('It receives interest on loans given to customers.', 'operating', 'investing', 'Lending is its main business.'),
    item('It receives a dividend on shares that it holds for dealing.', 'operating', 'investing', 'For a financial enterprise, dividends received are operating.'),
    item('It gives new loans to customers.', 'operating', 'investing', 'For a lender these are like the goods of a trader.'),
    item('It buys shares in order to sell them at a profit next month.', 'operating', 'investing', 'Securities held for dealing are like stock in trade.'),
    item('It pays a dividend to its own shareholders.', 'financing', 'operating', 'AS 3 puts dividends paid under financing for every enterprise.'),
    item('It issues equity shares for cash.', 'financing', 'operating', 'Its own share capital goes up. This is not a loan to a customer.'),
    item('It buys an office building for its own use.', 'investing', 'operating', 'The building is a long-term asset and not part of the lending business.'),
    item('It sells the old furniture of a branch.', 'investing', 'operating', 'Furniture is a long-term asset, for a lender as for others.'),
    item('It issues bonus shares.', 'none', 'financing', 'No cash moves.'),
    item('It turns debentures that it had issued into equity shares.', 'none', 'financing', 'One claim takes the place of another, and no cash moves.'),
  ],
});

const TREATS = {
  add: { label: 'Added', means: 'An item is added if it lowered the profit without using operating cash, or if working capital set cash free.' },
  less: { label: 'Taken off', means: 'An item is taken off if it raised the profit without bringing operating cash, or if it used operating cash that the profit does not show.' },
  outside: { label: 'Not here, but under investing or financing', means: 'This place is for cash that moved without touching the profit before tax or working capital.' },
  never: { label: 'Left out of the whole statement', means: 'An item stays out if no cash moved and the profit before tax did not feel it.' },
} as const;

const adjust = classifyTemplate({
  id: 'F14.adjustment-in-the-indirect-method',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: TREATS,
  ask: 'The indirect method starts from net profit **before tax**, and AS 3 applies to this trading company. What happens to this item on the way to operating cash?',
  hints: ['Has the profit felt it? Has operating cash felt it?'],
  items: [
    item('Depreciation of the year', 'add', 'never', 'It lowered the profit, and no cash was paid.'),
    item('Loss on the sale of a van', 'add', 'less', 'It lowered the profit. The price of the van is shown under investing.'),
    item('Interest charged on debentures', 'add', 'less', 'It lowered the profit, and AS 3 shows the payment under financing.'),
    item('Goodwill written off against the profit', 'add', 'never', 'It lowered the profit without any payment.'),
    item('A fall in trade debtors', 'add', 'less', 'Customers paid more than the sales of the year.'),
    item('Profit on the sale of land', 'less', 'add', 'It raised the profit, but the whole price is shown under investing.'),
    item('Dividend received, credited to the profit and loss account', 'less', 'add', 'It raised the profit, and for a trading company it belongs under investing.'),
    item('A rise in stock', 'less', 'add', 'Cash went into goods that are not yet sold.'),
    item('Income tax paid in the year', 'less', 'never', 'The start is profit before tax, so the tax paid has still to come off.'),
    item('Cash paid for a new machine', 'outside', 'less', 'The profit has not felt the price. It is an investing payment.'),
    item('Cash from an issue of shares', 'outside', 'add', 'It is no part of the profit. It is a financing receipt.'),
    item('A bonus issue out of the general reserve', 'never', 'outside', 'One part of shareholders’ funds becomes another, without cash.'),
    item('Land taken over in exchange for debentures', 'never', 'outside', 'No cash moved, and the profit did not change.'),
  ],
});

const AS3_FACTS: Fact[] = [
  fact('A cash flow statement explains why cash and cash equivalents changed in the year.', 'A cash flow statement explains why working capital changed in the year.', 'The change in working capital is the subject of a fund flow statement.'),
  fact('An investment is usually a cash equivalent only if it falls due within about three months of its purchase.', 'An investment is a cash equivalent if it falls due within one year of its purchase.', 'A cash equivalent must turn into a known sum soon, with hardly any risk of a change in value.'),
  fact('Equity shares held for a quick sale are not cash equivalents.', 'Equity shares held for a quick sale are cash equivalents.', 'The price that they will fetch is not known in advance.'),
  fact('The direct method and the indirect method give the same net cash from operating activities.', 'The indirect method gives a lower net cash from operating activities than the direct method.', 'The two methods reach one figure by different roads. Investing and financing are the same in both.'),
  fact('Under AS 3, taxes paid are operating unless they can be linked to an investing or financing deal.', 'Under AS 3, taxes paid are always financing, as they are paid to the government.', 'Most tax cannot be split between the groups, so it is kept with the operating flows.'),
  fact('Under AS 3, dividends paid are financing for every kind of enterprise.', 'Under AS 3, dividends paid are operating for a finance company.', 'What changes for a finance company is interest paid, and interest and dividends received.'),
  fact('When a machine is sold, its full price is an investing inflow.', 'When a machine is sold, only the profit on it is an investing inflow.', 'The profit is taken off in operating activities, so that nothing is counted twice.'),
  fact('If a machine is bought on instalments, the interest part is financing and the loan part is investing.', 'If a machine is bought on instalments, the whole of each instalment is operating.', 'AS 3 splits each payment into interest and the price of the machine.'),
  fact('Assets taken over in exchange for shares are left out of the cash flow statement and described elsewhere.', 'Assets taken over in exchange for shares are shown as an investing outflow and a financing inflow.', 'No cash moved on either side.'),
  fact('Under AS 3 and Ind AS 7, the effect of a new exchange rate on foreign cash held is shown apart from the three groups.', 'Under AS 3 and Ind AS 7, the effect of a new exchange rate on foreign cash held is an investing flow.', 'No cash came in or went out. The separate line lets opening and closing cash agree.'),
];

const IND_FACTS: Fact[] = [
  fact('AS 3 has a separate line for extraordinary items in each group, and Ind AS 7 has none.', 'Ind AS 7 has a separate line for extraordinary items in each group, and AS 3 has none.', 'Under Ind AS no item may be called extraordinary.'),
  fact('Under Ind AS 7, an overdraft repayable on demand can form part of cash and cash equivalents.', 'Under Ind AS 7, an overdraft repayable on demand is always an investing item.', 'It counts when it is a regular part of how the firm manages its cash. AS 3 says nothing of this kind.'),
  fact('Ind AS 7 asks for the changes in liabilities from financing, with cash and non-cash changes.', 'AS 3 asks for the changes in liabilities from financing, and Ind AS 7 does not.', 'It shows how loans moved from the opening to the closing balance.'),
  fact('Under Ind AS 7, buying more shares of a subsidiary without a change of control is financing.', 'Under Ind AS 7, buying more shares of a subsidiary without a change of control is operating.', 'It is a deal between owners of the same group. AS 3 does not deal with it.'),
  fact('Both AS 3 and Ind AS 7 allow the direct method and the indirect method.', 'AS 3 allows only the indirect method, and Ind AS 7 allows only the direct method.', 'The choice is open under both, though the direct method tells the reader more.'),
  fact('For a manufacturer, both AS 3 and Ind AS 7 put interest paid under financing.', 'For a manufacturer, AS 3 puts interest paid under financing and Ind AS 7 puts it under operating.', 'The two standards agree here. They also agree on interest received, which is investing.'),
  fact('Both AS 3 and Ind AS 7 put dividends paid under financing.', 'AS 3 puts dividends paid under financing, and Ind AS 7 puts them under operating.', 'The two standards agree on dividends.'),
  fact('Ind AS 7 applies to companies that prepare their accounts under Ind AS.', 'Ind AS 7 applies only to banks, and AS 3 to every other company.', 'The other companies that need a cash flow statement follow AS 3.'),
];

const READ_FACTS: Fact[] = [
  fact('Operating cash far below profit for several years calls for a look at debtors and stock.', 'Operating cash far below profit for several years shows that the profit is of high quality.', 'Profit that does not turn into cash may be stuck in unpaid sales or slow goods.'),
  fact('Free cash flow is what is left of operating cash after spending on fixed assets.', 'Free cash flow is what is left of operating cash after the dividend.', 'The dividend is one of the uses of free cash flow.'),
  fact('A young, growing company often has a negative free cash flow.', 'A negative free cash flow always means that a company is about to fail.', 'It may be spending on plant faster than it earns. What matters is whether that spending pays off.'),
  fact('Operating cash ÷ current liabilities shows how far the year’s own cash could meet the dues.', 'Operating cash ÷ current liabilities shows how much profit is made on each rupee of sales.', 'It is a test of liquidity that uses a flow and not the balances of one day.'),
  fact('Cash can rise in a year in which the company makes a loss.', 'Cash cannot rise in a year in which the company makes a loss.', 'Depreciation uses no cash, and stock may be run down or a loan taken.'),
  fact('Delaying payments to suppliers lifts operating cash for a time.', 'Delaying payments to suppliers lowers operating cash at once.', 'Creditors rise and cash stays in the bank until they are paid. It cannot be repeated for ever.'),
  fact('Repaying a loan does not lower the profit of the year.', 'Repaying a loan lowers the profit of the year by the sum repaid.', 'It is a financing payment. Only the interest is an expense.'),
  fact('Net cash from operating activities ÷ net profit tests how much of the profit has come in as cash.', 'Net cash from operating activities ÷ share capital tests how much of the profit has come in as cash.', 'The quality of profit is seen by setting cash against the profit itself.'),
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const PATTERNS: Scene[] = [
  {
    stem: 'Operating cash is −₹ 40 lakh, investing cash is −₹ 90 lakh and financing cash is +₹ 1.5 crore. The company began to sell its product last year. Which reading fits best?',
    correct: 'A start-up that lives on its investors’ money while it builds',
    wrong: [
      w('A settled business that returns spare cash to its shareholders', 'Read the signs the wrong way round.', 'Here the money comes in from financing. Nothing is spare.', true),
      w('A firm that is winding up and selling off its plant for cash', 'Took a payment for a receipt.', 'Investing cash is negative, so plant is being bought.'),
      w('A profitable firm that pays for all of its growth out of its own sales', 'Overlooked the operating figure.', 'Operations use up cash, so growth is paid for by others.'),
    ],
    why: 'Cash comes from investors and goes into losses and plant. The question to ask is how long the money will last.',
  },
  {
    stem: 'For four years operating cash has been well above net profit. Investing outflows are small, and most of the cash goes to dividends and loan repayments. What does this suggest?',
    correct: 'A mature company that has few new projects to spend money on',
    wrong: [
      w('A young company that borrows heavily to build its first plant', 'Matched the wrong stage.', 'Loans are being repaid, and hardly any plant is bought.', true),
      w('A company in trouble that sells its plant to keep trading', 'Saw a sale that is not there.', 'Investing is still an outflow, and operations bring in cash.'),
      w('A company whose profit is not real, as cash and profit differ', 'Turned the test of quality round.', 'Cash above profit is the comfortable side. Depreciation often explains it.'),
    ],
    why: 'Strong operating cash with few new projects is returned to lenders and shareholders. One caution: too little spending may leave the plant old.',
  },
  {
    stem: 'Profit rose by 30%, but operating cash fell from ₹ 80 lakh to ₹ 10 lakh. Debtors doubled, while sales grew by 25%. What should an analyst suspect first?',
    correct: 'That sales were made on easy terms and may not be collected',
    wrong: [
      w('That heavy depreciation has pulled the operating cash down', 'Used an item that moves no cash.', 'Depreciation lowers profit and not cash, so it would widen the gap the other way.', true),
      w('That a large loan was repaid, which used up the operating cash', 'Looked in the wrong group.', 'A repayment is financing. It does not touch operating cash.'),
      w('That new machines were paid for, which lowered the cash earned from trading', 'Looked in the wrong group.', 'Machines are investing payments.'),
    ],
    why: 'Debtors grew four times as fast as sales. The profit is on paper until customers pay. Ask for the age of the debts before judging.',
  },
  {
    stem: 'A company’s cash balance rose by ₹ 60 lakh. Operating cash was −₹ 1 crore, plant was sold for ₹ 1.2 crore and new loans brought in ₹ 40 lakh. What is the fairest comment?',
    correct: 'The rise hides a business that uses up cash and sells its plant',
    wrong: [
      w('The larger balance shows that the business had a good year in cash terms', 'Looked at the total only.', 'The main business lost ₹ 1 crore of cash. The rise came from elsewhere.', true),
      w('The sale of plant shows that the company is growing faster than before', 'Took a sale for a purchase.', 'A company that grows buys plant.'),
      w('The new loans show that lenders have tested and approved its future', 'Read too much into one loan.', 'Lenders may have taken security. A loan does not prove that the business earns cash.'),
    ],
    why: 'Plant can be sold only once, and loans have to be repaid. Unless operations turn round, the balance will not last.',
  },
  {
    stem: 'A company borrowed ₹ 5 crore and used it to pay a dividend of ₹ 5 crore. Its free cash flow for the year was nil. Which comment is soundest?',
    correct: 'The dividend was not earned in cash, and debt has paid for it',
    wrong: [
      w('The dividend shows strength, since weak companies do not pay dividends', 'Judged by the payment and not by its source.', 'Free cash flow was nil, so the business itself did not bring in the money.', true),
      w('The two flows cancel each other, so the company is where it was before', 'Looked at the cash and not at the claims.', 'Cash is the same, but the company now owes ₹ 5 crore more.'),
      w('Free cash flow must be wrong, since a dividend is always paid out of it', 'Took a wise rule for a law.', 'A dividend can be paid out of borrowed cash, as this one was.'),
    ],
    why: 'Shareholders got cash today, and lenders got a claim on tomorrow. It cannot go on year after year.',
  },
  {
    stem: 'A trader made a loss of ₹ 12 lakh, yet operating cash was +₹ 30 lakh. Stock fell by ₹ 35 lakh. Creditors did not change. What explains the figures best?',
    correct: 'Stock was sold and not replaced, which cannot go on for ever',
    wrong: [
      w('The loss must be a mistake, as a firm with a loss cannot earn cash', 'Took profit and cash for one thing.', 'A fall in stock releases cash even when the sales make a loss.', true),
      w('Suppliers were made to wait longer, which kept the cash in the bank', 'Named a cause that the facts rule out.', 'Creditors did not change.'),
      w('New shares were issued to cover the trading loss', 'Looked in the wrong group.', 'An issue of shares is financing, not operating.'),
    ],
    why: 'The cash came out of the store room. To go on trading, the firm will have to buy goods again.',
  },
  {
    stem: 'Operating cash is ₹ 2 crore a year. Plant that wears out costs ₹ 1.8 crore a year to replace, but only ₹ 60 lakh was spent. Free cash flow is shown as ₹ 1.4 crore. How should it be read?',
    correct: 'With care, as spending put off makes the figure look too good',
    wrong: [
      w('As it stands, since free cash flow is worked out from real payments', 'Trusted the figure without asking what lies behind it.', 'The payments are real, but they are too small to keep the plant going.', true),
      w('As too low, since the dividend has not yet been added to the figure', 'Misunderstood the figure.', 'The dividend is paid out of free cash flow and is never added to it.'),
      w('As a loss, since the plant has lost more value', 'Mixed cash with profit.', 'Free cash flow is not a profit. The wear shows in depreciation.'),
    ],
    why: 'If the plant had been replaced as needed, only ₹ 20 lakh would have been free.',
  },
  {
    stem: 'Two companies each have operating cash of ₹ 50 lakh. In the first it is close to the profit. In the second the profit is ₹ 10 lakh, and creditors rose by ₹ 38 lakh. Which one is likely to repeat its figure?',
    correct: 'The first, as the second mainly put off paying its suppliers',
    wrong: [
      w('The second, as it brought in five times its profit in cash', 'Took a high ratio as good without asking why.', 'Most of the cash belongs to suppliers who have yet to be paid.', true),
      w('Both alike, as the cash earned from operations is the same', 'Looked at the total and not at its make-up.', 'One comes from trading and the other from waiting to pay.'),
      w('Neither, as one year has no link with the next', 'Went too far.', 'Cash that comes from profit tends to come again if trading stays the same.'),
    ],
    why: 'Suppliers can be made to wait longer once. Next year they have to be paid, and the cash goes out again.',
  },
];

/** The closing balance as a check: which group is missing. */
const SIGN = (n: number) => `${n < 0 ? 'an outflow' : 'an inflow'} of ${rupees(Math.abs(n))}`;
const missing = computedTextTemplate({
  id: 'F14.missing-group',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const t = 5000;
    const [open, change] = [t * rng.int(8, 40), t * rng.int(3, 20) * (rng.bool() ? 1 : -1)];
    const operating = t * rng.int(30, 90);
    const investing = -t * rng.int(20, 80);
    const financing = change - operating - investing;
    if (open + change <= 0 || Math.abs(financing) < 20_000 || Math.abs(change) === Math.abs(financing)) return null;
    const close = open + change;
    return {
      text: `Operating activities of ${pickCompany(rng)} brought in cash, and investing activities used cash. The other figures are below. What is the net figure for financing activities?`,
      tables: [money([['Net cash from operating activities', operating], ['Net cash used in investing activities', -investing], ['Cash and cash equivalents at the start', open], ['Cash and cash equivalents at the end', close]], ['Figure', 'Amount'])],
      hints: ['By how much did cash change, and in which direction?'],
      working: [
        { title: 'Change in cash', text: `${rupees(close)} − ${rupees(open)}: cash ${change > 0 ? 'rose' : 'fell'} by ${rupees(Math.abs(change))}` },
        { title: 'First two groups', text: `${rupees(operating)} − ${rupees(-investing)}: ${SIGN(operating + investing)}` },
        { title: 'Financing', text: `The rest is ${SIGN(financing)}` },
      ],
      explanation: 'The three groups together equal the change in cash and cash equivalents.',
      correct: `A net ${SIGN(financing).replace(/^an /, '')}`,
      errors: [
        err(`A net ${SIGN(-financing).replace(/^an /, '')}`, 'Turned the sign round.', 'Opening cash and the three groups must add up to the closing cash.', true),
        err(`A net ${SIGN(financing - 2 * change).replace(/^an /, '')}`, 'Took the change in cash the wrong way.', `Cash ${change > 0 ? 'rose' : 'fell'} in the year.`),
        err(`A net ${SIGN(-operating - investing).replace(/^an /, '')}`, 'Forgot the change in cash.', 'The groups add up to the change, which is not nil.'),
        err(`A net ${SIGN(close - operating - investing).replace(/^an /, '')}`, 'Forgot the opening cash.', 'The groups explain the change and not the whole closing balance.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    const x = v('Cash and cash equivalents at the end') - v('Cash and cash equivalents at the start') - v('Net cash from operating activities') + v('Net cash used in investing activities');
    return `A net ${x < 0 ? 'outflow' : 'inflow'} of ${rupees(Math.abs(x))}`;
  },
});

export const wordTemplates: Template[] = [
  ...[
    maker,
    lender,
    adjust,
    missing,
    factTemplate({ id: 'F14.true-as3', conceptId: 'c1', difficulty: 'easy', about: 'the cash flow statement', facts: AS3_FACTS, hints: ['Did cash move, and for what?'] }),
    factTemplate({ id: 'F14.true-as3-and-ind-as7', conceptId: 'c8', difficulty: 'medium', about: 'AS 3 and Ind AS 7', facts: IND_FACTS, hints: ['The two agree on more than many people think.'] }),
    statementsTemplate({ id: 'F14.three-statements-standards', conceptId: 'c8', difficulty: 'complex', about: 'the two standards on cash flow', facts: [...IND_FACTS, ...AS3_FACTS.slice(4)], hints: ['Take each statement by itself.'] }),
    factTemplate({ id: 'F14.true-analysis', conceptId: 'c7', difficulty: 'medium', about: 'reading a cash flow statement', facts: READ_FACTS, hints: ['Profit and cash part company for a reason. Look for it.'] }),
    sceneTemplate({ id: 'F14.pattern-of-flows', conceptId: 'c7', difficulty: 'complex', scenes: PATTERNS, hints: ['Where did the cash come from, and can it come again?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F14.tf-cash-flow', conceptId: 'c6', difficulty: 'easy', facts: [...AS3_FACTS.slice(5), ...READ_FACTS.slice(4)], hints: ['Did cash move, and in which group?'] }),
];
