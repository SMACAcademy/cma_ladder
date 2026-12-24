/** A77.d4: theory in two parts on preparing a company's cash flow statement: hidden figures, deals without cash, working capital, formats and the final check. */
import { twoParts, type Part } from './A73.kit';

const PARTS: Part[] = [
  {
    ask: 'A question gives two balance sheets but no statement of profit and loss. Explain how net profit before tax is found, and what may hide a part of it.',
    answer: {
      text: [
        'Start from the change in Surplus and undo everything that passed through it:',
        '- **Add** transfers to General Reserve and to other reserves, dividends declared during the year, and the current tax charge.',
        '- **Dividends:** the final dividend of last year, declared this year, counts. The dividend proposed for this year does not.',
        '- **What hides a part:** a bonus issue out of General Reserve lowers that reserve, so the transfer is larger than its rise.',
        '- The result is the starting point of the indirect method.',
      ].join('\n'),
    },
    points: ['Change in Surplus plus transfers and tax', 'Dividends declared in the year, and not the one proposed', 'A bonus issue hides part of a transfer', 'The result opens the indirect method'],
    watch: 'Profit after tax is not the starting point under AS 3. Add the tax charge as well.',
  },
  {
    ask: 'How are these treated in a cash flow statement: a bonus issue, debentures converted into shares, preference shares redeemed at a premium, and a transfer to Capital Redemption Reserve?',
    answer: {
      text: [
        'Ask in each case whether cash moved:',
        '- **Bonus issue and conversion:** no cash. Both are left out of the three groups and described elsewhere in the accounts.',
        '- **Preference shares redeemed:** a financing payment of the face value **and** the premium.',
        '- **Premium met from Securities Premium:** the profit has not felt it, so nothing is added back. A premium charged to profit would be added back.',
        '- **Transfer to Capital Redemption Reserve:** an entry between reserves. It is added back only when profit is rebuilt from Surplus.',
      ].join('\n'),
    },
    points: ['Bonus issue and conversion left out and described', 'Redemption with its premium under financing', 'When a premium is added back to profit, and when not', 'Transfer to Capital Redemption Reserve is no flow'],
    watch: 'The premium is a part of the financing payment in every case. Only the adjustment of the profit depends on where it was charged.',
  },
  {
    ask: 'Name four current liabilities of a manufacturer that are not working capital in its cash flow statement under AS 3. For what is each of them used?',
    answer: {
      text: [
        'The heading in the Balance Sheet does not decide the group:',
        '- **Current maturities of a term loan** go with the long-term part of the loan, to find what was borrowed or repaid: financing.',
        '- **Interest accrued on borrowings** and **unpaid dividend** are used to find the interest and the dividend paid: financing.',
        '- **Payables for plant** are used to find the cash paid for plant: investing.',
        '- **Provision for tax** gives the tax paid, on a line of its own in the operating group.',
      ].join('\n'),
    },
    points: ['Current maturities, for the change in the loan', 'Interest accrued and unpaid dividend, for the sums paid', 'Payables for plant, for the investing group', 'Provision for tax, for the tax paid'],
    watch: 'Say what each balance is used for. A bare list answers only half of the question.',
  },
  {
    ask: 'Set out the form of the operating group under the direct method and under the indirect method.',
    answer: {
      text: 'Both forms end with the same figure. The investing and financing groups do not change.',
      tables: [
        {
          head: ['Direct method', 'Indirect method'],
          rows: [
            ['Cash received from customers', 'Net profit before tax'],
            ['Less: Cash paid to suppliers', 'Add: Charges without cash, such as depreciation'],
            ['Less: Cash paid to employees', 'Add: Interest expense and losses on assets sold'],
            ['Less: Cash paid for other expenses', 'Less: Income from investments and gains on assets sold'],
            ['–', 'Operating profit before working capital changes'],
            ['–', 'Adjust: Changes in inventories, receivables and payables'],
            ['Cash generated from operations', 'Cash generated from operations'],
            ['Less: Income tax paid', 'Less: Income tax paid'],
            ['Net cash from operating activities', 'Net cash from operating activities'],
          ],
        },
      ],
    },
    points: ['Direct method: receipts from customers and the kinds of payment', 'Indirect method: profit before tax and the adjustments to it', 'Working capital changes in the indirect method only', 'Tax paid and one net figure in both'],
    watch: 'Depreciation has no line in the direct method.',
  },
  {
    ask: 'Explain two correct ways of dealing with a rise in the provision for doubtful debts under the indirect method. What goes wrong if they are mixed?',
    answer: {
      text: [
        'The rise in the provision lowered the profit, but nobody was paid:',
        '- **First way:** add the rise back to profit, and take the change in receivables **gross**, before the provision.',
        '- **Second way:** add nothing back, and take the change in receivables **net** of the provision. The provision has already lowered this balance.',
        '- **Mixed:** if the rise is added back and receivables are also taken net, it counts twice, and operating cash is too high by the rise.',
        '- Example: gross receivables up by 50, provision up by 8. Both ways give −42.',
      ].join('\n'),
    },
    points: ['First way: add back, and take receivables gross', 'Second way: no line, and take receivables net', 'Mixed: the provision counts twice', 'An example or a reason'],
    watch: 'Say which receivables you use, gross or net. Without this the answer cannot be followed.',
  },
  {
    ask: 'The closing cash in a cash flow statement does not agree with the Balance Sheet. How would you look for the slip, and why should you not put in a balancing figure?',
    answer: {
      text: [
        'The size of the gap is a clue:',
        '- **Gap equal to one line:** the line was left out, or entered twice. Unpaid dividend, interest accrued and goodwill amortised are often forgotten.',
        '- **Gap equal to twice a line:** the line is on the wrong side, such as a gain on a sale that was added.',
        '- **Then compare:** every line of the two balance sheets should be explained by the statement or by a deal without cash.',
        '- A balancing figure hides the slip and explains nothing to the reader.',
      ].join('\n'),
    },
    points: ['A gap equal to a line: left out or entered twice', 'A gap of twice a line: on the wrong side', 'Every line of the two balance sheets ticked off', 'A balancing figure explains nothing'],
    watch: 'Before looking for a slip, ask whether foreign currency is held. The effect of the exchange rate is a true difference.',
  },
  {
    ask: 'A company takes over a business and issues shares to pay for it. How does this affect the cash flow statement and its workings?',
    answer: {
      text: [
        'No cash moves on the purchase, but many balances change:',
        '- **In the statement:** nothing appears under investing or financing. The deal is described elsewhere in the accounts.',
        '- **Plant:** what was taken over is deducted from the plant that came in, before the cash paid for plant is found.',
        '- **Inventories, receivables and payables taken over** are left out of the changes in working capital, as trading did not cause them.',
        '- Shares issued to the seller are left out of the cash received from the issue of shares.',
      ].join('\n'),
    },
    points: ['Left out of the three groups and described', 'Plant taken over is not plant paid for', 'Working capital items of the business left out of the changes', 'Shares given to the seller brought no cash'],
    watch: 'If a part of the price is paid in cash, that part is an investing payment.',
  },
  {
    ask: 'How is the cash paid for plant found when plant is shown at cost, and how when it is shown net of depreciation?',
    answer: {
      text: [
        'In both cases draw up the account and look for what came in:',
        '- **At cost:** closing balance + cost of plant sold or scrapped − opening balance. Depreciation has an account of its own.',
        '- **Net:** closing balance + depreciation of the year + book value of plant sold or scrapped − opening balance.',
        '- **From plant that came in to cash paid:** deduct what was taken over for shares or debentures and any revaluation, and allow for what was owed to suppliers of plant at each end.',
        '- The price of plant sold is shown separately, as a receipt.',
      ].join('\n'),
    },
    points: ['Account at cost, with the cost of what left', 'Account at net value, with depreciation and book value', 'Deals without cash, revaluation and sums owed', 'Price of plant sold shown separately'],
    watch: 'Never mix the two: cost goes with an account at cost, and book value with a net account.',
  },
];

export const theoryUnit = twoParts('A77', 4, 'Preparing the statement: theory', 'Hidden figures, deals without cash, forms and checks, in two short parts', PARTS);
