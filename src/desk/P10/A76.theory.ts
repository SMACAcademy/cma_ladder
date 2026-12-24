/** A76.d4: theory in two parts on where flows go: scope, cash equivalents, the main business, interest and tax, deals without cash, foreign currency, and AS 3 against Ind AS 7. */
import { twoParts, type Part } from './A73.kit';

const PARTS: Part[] = [
  {
    ask: 'Which companies may leave out the cash flow statement? Which standard do the other companies follow, and by which method?',
    answer: {
      text: [
        'The Companies Act makes the statement a part of the financial statements, with a few exceptions:',
        '- **May leave it out:** a one person company, a small company, a dormant company, and a private company that is a recognised start-up with its yearly filings in order.',
        '- **Standard:** AS 3 for companies on the Accounting Standards, and Ind AS 7 for companies on Ind AS.',
        '- **Method:** both standards allow the direct and the indirect method.',
        '- Listed companies use the indirect method in the annual report, as SEBI asks.',
      ].join('\n'),
    },
    points: ['Kinds of company that may leave it out', 'AS 3 or Ind AS 7, by the set of standards followed', 'Both methods allowed', 'Listed companies: the indirect method'],
    watch: 'An unlisted company is not excused for that reason. Name the four kinds.',
  },
  {
    ask: 'What are cash equivalents? Explain whether these are cash equivalents: shares held for a quick sale, a treasury bill bought 80 days before its due date, and a two-year deposit with one month left.',
    answer: {
      text: [
        'Cash equivalents are short-term, highly liquid investments held to meet dues in the near future:',
        '- **Tests:** they turn into a known sum of cash at once, bear hardly any risk of a change in value, and as a rule fall due within three months of purchase.',
        '- **Shares:** no. They can be sold fast, but their price is not known in advance.',
        '- **Treasury bill:** yes. The sum is known, and 80 days are within three months.',
        '- **Deposit:** no. The period is counted from the day of the deposit, and that was two years.',
      ].join('\n'),
    },
    points: ['Meaning and tests of a cash equivalent', 'Shares: no, with the reason', 'Treasury bill: yes, with the reason', 'Deposit: no, as time runs from the start'],
    watch: 'Give the reason in each case. A bare yes or no earns little.',
  },
  {
    ask: '“The same payment can be operating in one company and investing in another.” Explain with two examples, and name one flow that has the same place in every company.',
    answer: {
      text: [
        'Operating flows come from the main business, and the main business differs:',
        '- **Land:** a builder of flats buys it as stock in trade, so the payment is operating. A hospital that buys land for a new wing shows it under investing.',
        '- **Loans given:** operating for a bank, whose business is lending. Investing for a textile mill.',
        '- **Same place everywhere:** a dividend paid to the company’s own shareholders is financing for every enterprise under AS 3.',
        '- A payment for a building for the company’s own use is investing for all.',
      ].join('\n'),
    },
    points: ['Operating means the main business that earns the revenue', 'First example, with both places', 'Second example, with both places', 'A flow with the same place everywhere'],
    watch: 'Each example needs two companies. One company shows nothing about the difference.',
  },
  {
    ask: 'How does AS 3 deal with taxes paid, and with interest that was added to the cost of an asset?',
    answer: {
      text: [
        'Both are shown on lines of their own:',
        '- **Tax in general:** operating, because it is seldom possible to say which part comes from which deal.',
        '- **Tax that can be specifically identified** with an investing or financing deal, such as tax on the gain from land, goes to that group. The total tax paid is disclosed too.',
        '- **Capitalised interest:** the total interest paid is disclosed, whether it was charged to profit or added to an asset under AS 16. For a manufacturer it is financing.',
        '- So the payment for the asset is shown without this interest.',
      ].join('\n'),
    },
    points: ['Tax is operating as a rule', 'Identified tax follows its deal, and the total is disclosed', 'Total interest paid, capitalised part included', 'Payment for the asset without the interest'],
    watch: 'The Balance Sheet includes the interest in the cost of the asset. The cash flow statement does not.',
  },
  {
    ask: 'What are investing and financing deals without cash? Give three examples, and state how they are reported.',
    answer: {
      text: [
        'They change assets, capital or debts, but no cash or cash equivalent moves:',
        '- **Examples:** plant taken over by accepting a debt to the seller; a business bought for shares; debentures converted into shares.',
        '- **Report:** they are left out of the cash flow statement.',
        '- They are described elsewhere in the financial statements, so that the reader gets all relevant facts about them.',
        '- If a part of the price is paid in cash, that part is shown in the statement.',
      ].join('\n'),
    },
    points: ['Meaning, with three examples', 'Left out of the statement', 'Described elsewhere in the financial statements', 'A cash part is shown'],
    watch: 'Do not show such a deal as a payment and a receipt of the same sum. Neither took place.',
  },
  {
    ask: 'Explain the treatment of foreign currency in a cash flow statement: flows, unrealised differences, and foreign cash held at the year-end.',
    answer: {
      text: [
        'The statement is in rupees and should show only real flows:',
        '- **Flows:** at the rate of the day of the flow. A rate that comes close to it, such as a weighted average, may be used.',
        '- **Unrealised differences,** as on a dollar loan, are no flows. In the indirect method they are taken out of the profit.',
        '- **Foreign cash held** is restated at the closing rate. The effect is shown separately, after the three groups.',
        '- Without this line, opening and closing cash would not agree.',
      ].join('\n'),
    },
    points: ['Rate of the day, or a close average', 'Unrealised differences removed from profit', 'Effect on cash held shown separately', 'Its purpose: opening and closing cash agree'],
    watch: 'The closing rate is for balances and not for flows.',
  },
  {
    ask: 'State four points on which Ind AS 7 differs from AS 3 for 2026-27.',
    answer: {
      text: [
        'The two standards agree on the three groups, the two methods, and the places of interest and dividends. They differ on these points:',
        '- **Extraordinary items:** disclosed separately under AS 3. Ind AS know no such items.',
        '- **Overdraft:** one that is repayable on demand and a regular part of managing cash belongs to cash and cash equivalents under Ind AS 7. AS 3 has no rule.',
        '- **Change of a stake without loss of control:** financing under Ind AS 7. AS 3 does not deal with it.',
        '- **Notes:** Ind AS 7 asks for changes in liabilities from financing and for supplier finance arrangements.',
      ].join('\n'),
    },
    points: ['Extraordinary items', 'Overdraft in cash and cash equivalents', 'Change of a stake with control kept', 'A note that only Ind AS 7 asks for'],
    watch: 'Interest and dividends are not a difference in India. The choice that international IAS 7 long allowed was not taken over.',
  },
  {
    ask: 'When does AS 3 allow net figures in place of gross receipts and payments? Give an example of each case.',
    answer: {
      text: [
        'Gross figures are the rule for the major classes of receipts and payments. There are exceptions:',
        '- **On behalf of customers:** the flows reflect the activities of the customer and not of the enterprise. Example: rent collected for owners and passed on.',
        '- **Quick turnover:** items with large sums and short maturities. Example: loans taken for up to three months.',
        '- **Financial enterprises:** certain deposits and loans, such as deposits with a fixed maturity date accepted and repaid.',
        '- Plant bought and plant sold are never netted.',
      ].join('\n'),
    },
    points: ['Flows on behalf of customers, with an example', 'Quick turnover and short maturities, with an example', 'Deposits or loans of a financial enterprise', 'Gross figures remain the rule'],
    watch: 'Allowed does not mean required. The enterprise may show gross figures in these cases as well.',
  },
];

export const theoryUnit = twoParts('A76', 4, 'What goes where: theory', 'Scope, cash, groups, tax, foreign currency and the two standards, in two short parts', PARTS);
