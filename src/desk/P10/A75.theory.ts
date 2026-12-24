/** A75.d4: theory in two parts on Division II: the form, financial items, other comprehensive income, changes in equity, and debt. */
import { twoParts, type Part } from './A73.kit';

const PARTS: Part[] = [
  {
    ask: 'State the main points in which Division II differs from Division I of Schedule III.',
    answer: {
      text: [
        'Main differences:',
        '- **Order and lines:** Division II begins with assets. It has lines for investment property, goodwill, financial assets, financial liabilities, lease liabilities and current tax.',
        '- **Other comprehensive income:** shown after the profit for the period in Division II. Division I has no such item.',
        '- **Statement of Changes in Equity:** a statement of its own in Division II. In Division I the note on Reserves and Surplus gives the movements.',
        '- **Extraordinary items:** a line in Division I. Not allowed in Division II.',
        '- **Limit for showing an item of income or expense:** 1% of revenue or ₹ 10,00,000, whichever is higher, against 1% or ₹ 1,00,000.',
      ].join('\n'),
    },
    points: ['Assets first, with financial items on lines of their own', 'Other comprehensive income only in Division II', 'Statement of Changes in Equity only in Division II', 'No extraordinary items, or another limit for separate disclosure'],
    watch: 'Compare the two forms point by point. A description of Division II alone does not answer the question.',
  },
  {
    ask: 'What is other comprehensive income? Give two items that are never reclassified to profit or loss, and two that are reclassified later.',
    answer: {
      text: [
        'Other comprehensive income:',
        '- **Meaning:** income and expense that an Ind AS requires or allows to be kept out of profit or loss. Together with the profit it makes total comprehensive income.',
        '- **Never reclassified:** changes in revaluation surplus; remeasurement of defined benefit plans; gains on shares for which the company made this choice.',
        '- **Reclassified later:** gains on bonds measured at fair value through other comprehensive income; translation of a foreign operation; the effective part of a cash flow hedge.',
        '- Each group is shown with the tax on it.',
      ].join('\n'),
    },
    points: ['Meaning, and its place in total comprehensive income', 'Two items that are never reclassified', 'Two items that are reclassified later', 'Each group shown with its tax'],
    watch: 'Shares and bonds fall in different groups. Say which one you mean.',
  },
  {
    ask: 'Explain the two parts of the Statement of Changes in Equity. Why does it have a line for a restated opening balance?',
    answer: {
      text: [
        'The statement explains how equity moved from the first day of the year to the last:',
        '- **Part A, equity share capital:** opening balance, shares issued or bought back, closing balance.',
        '- **Part B, other equity:** a column for each reserve and for retained earnings. The rows show total comprehensive income, dividends, transfers and other changes.',
        '- **Restated balance:** under Ind AS 8 a material error of an earlier period, and most changes of accounting policy, are corrected in the earlier figures. The opening balance of the year therefore changes, and the line shows by how much.',
        '- The closing balances agree with the Balance Sheet.',
      ].join('\n'),
    },
    points: ['Part A: movements of equity share capital', 'Part B: a column for each reserve, and the kinds of change shown', 'Restated balance: errors and changes of policy corrected in earlier figures', 'Closing balances agree with the Balance Sheet'],
    watch: 'Under AS 5 an old error goes through this year’s profit. The restated balance belongs to Ind AS 8.',
  },
  {
    ask: 'When is an asset a financial asset, and when is a liability a financial liability? Give one example of each, and one of each kind that is not financial.',
    answer: {
      text: [
        'The test is a contract that is settled in cash or in another financial asset:',
        '- **Financial asset:** cash, a share in another company, or a contractual right to receive cash. Example: trade receivables.',
        '- **Financial liability:** a contractual duty to pay cash. Example: debentures issued.',
        '- **Not financial:** prepaid insurance is an asset that brings a service. An advance from a customer is a liability to be settled in goods.',
        '- Taxes are not financial either, as they arise from law and not from a contract.',
      ].join('\n'),
    },
    points: ['Financial asset explained, with an example', 'Financial liability explained, with an example', 'An asset and a liability that are not financial', 'Taxes arise from law and not from a contract'],
    watch: 'That a sum is paid in cash is not enough. GST is paid in cash, but no contract stands behind it.',
  },
  {
    ask: 'How does Ind AS treat (i) preference shares that the company must redeem, and (ii) debentures convertible into a fixed number of its shares?',
    answer: {
      text: [
        'Ind AS 32 looks at the substance and not at the legal name:',
        '- **Redeemable preference shares:** the company has to pay cash, so they are a financial liability, shown under borrowings. Their dividend is a finance cost and reduces the profit.',
        '- **Convertible debentures:** they are a compound instrument with two components.',
        '- **Liability component:** the present value of interest and repayment, at the market rate for similar debentures without conversion. The rest of the issue price is the **equity component**, shown in other equity.',
        '- Under AS, preference shares are share capital, and debentures are a borrowing in full until they are converted.',
      ].join('\n'),
    },
    points: ['Preference shares: a borrowing, with the dividend as a finance cost', 'Debentures: a compound instrument with two components', 'How the liability is measured, and the rest shown as equity', 'Contrast with the treatment under AS'],
    watch: 'Find the liability component first. The equity component is what is left.',
  },
];

export const theoryUnit = twoParts('A75', 4, 'Division II explained', 'Two short answers on the form and the ideas behind it', PARTS);
