/** A74.d4: theory in two parts on current and non-current, contingencies, notes on capital, and the ageing and ratio disclosures. */
import { twoParts, type Part } from './A73.kit';

const PARTS: Part[] = [
  {
    ask: 'When is an asset classified as current under Schedule III? What is the operating cycle, and what is used if it cannot be identified?',
    answer: {
      text: [
        'An asset is current if any one of these tests is met:',
        '- it is expected to be realised, or is meant to be sold or used up, in the normal operating cycle,',
        '- it is held mainly for trading,',
        '- it is expected to be realised within twelve months of the reporting date,',
        '- it is cash or a cash equivalent whose use is not restricted for twelve months or more.',
        '',
        '**Operating cycle:** the time between acquiring assets for processing and realising them in cash. If it cannot be identified, it is taken to be twelve months. All other assets are non-current.',
      ].join('\n'),
    },
    points: ['Tests of the operating cycle and of trading', 'Tests of twelve months and of cash free to use', 'Meaning of the operating cycle', 'Twelve months where the cycle cannot be identified'],
    watch: 'Say that any one test is enough. A receivable due within twelve months is current even if the cycle is shorter.',
  },
  {
    ask: 'Distinguish contingent liabilities from commitments, with two examples of each. How are they shown?',
    answer: {
      text: [
        'The two compared:',
        '- **Contingent liability:** a possible payment that depends on an uncertain future event, or a duty whose payment is not probable or cannot be estimated. Examples: a claim that the company does not accept as a debt, and a guarantee for another company’s loan.',
        '- **Commitment:** a payment that the company has bound itself to make for something still to be received or called. Examples: a building contract still to be carried out, and uncalled money on partly paid shares held.',
        '- **Where shown:** both are given in the notes, under separate headings. They are not in the totals of the Balance Sheet.',
        '- Once payment of a contingent liability becomes probable and can be estimated, a provision is made.',
      ].join('\n'),
    },
    points: ['Contingent liability explained, with two examples', 'Commitment explained, with two examples', 'Both in the notes and outside the totals', 'A provision once payment is probable and can be estimated'],
    watch: 'A guarantee for another company’s loan is contingent. The unfinished part of a building contract is a commitment.',
  },
  {
    ask: 'List the main contents of the note on Share Capital under Division I.',
    answer: {
      text: [
        'For each class of shares the note gives:',
        '- the number and amount of shares **authorised**, and of shares **issued, subscribed** and paid up, with the face value,',
        '- a **reconciliation** of the number of shares at the beginning and at the end of the year,',
        '- the **rights and restrictions** of each class, holders of more than 5% of the shares, and shares held by the holding company,',
        '- **shares held by promoters**, with the change during the year,',
        '- calls unpaid, with those of directors and officers, and the sum originally paid on forfeited shares,',
        '- for the last five years: bonus shares, shares issued for a consideration other than cash, and shares bought back.',
      ].join('\n'),
    },
    points: ['Authorised, issued, subscribed and paid-up shares, with face value', 'Reconciliation of the number of shares', 'Rights of the shares, large holders and promoters', 'Calls unpaid, forfeited shares, and issues of the last five years'],
    watch: 'Give the reconciliation in numbers of shares. A list of amounts alone leaves out its main part.',
  },
  {
    ask: 'What does the ageing schedule of trade payables show? Why are micro and small enterprises shown separately?',
    answer: {
      text: [
        'The schedule spreads unpaid sums over the time since they fell due:',
        '- **Columns:** less than 1 year, 1 to 2 years, 2 to 3 years, and more than 3 years. Sums not yet due and unbilled dues are shown separately.',
        '- **Lines:** micro and small enterprises, others, disputed dues of micro and small enterprises, and disputed dues of others.',
        '- **Why separately:** a special law gives these suppliers a right to be paid within a short time, with interest on delay. The split shows at a glance whether the company keeps to it.',
        '- If no due date was agreed, the age is counted from the date of the transaction.',
      ].join('\n'),
    },
    points: ['The four periods, counted from the due date', 'The four lines, with disputed dues shown apart', 'The law protects small suppliers against late payment, with interest', 'Date of the transaction where no due date was agreed'],
    watch: 'The periods for payables start with one year. Those for receivables start with six months.',
  },
  {
    ask: 'Where do these stand in the Balance Sheet under Division I, and why: (i) instalments of a term loan due within a year, (ii) an advance for a machine that arrives next month, and (iii) a dividend proposed after the year-end?',
    answer: {
      text: [
        'Each has a place that is easy to miss:',
        '- **Instalments due within a year:** short-term borrowings, as current maturities of long-term borrowings. They are shown there so that all debt that must soon be repaid is seen in one place.',
        '- **Advance for a machine:** long-term loans and advances, as a capital advance. It turns into a fixed asset and not into cash, so the date of delivery does not matter.',
        '- **Proposed dividend:** not in the Balance Sheet, as it was not a liability on the reporting date. The notes give the total and the amount per share.',
        '- The interest accrued on the loan goes to another head: other current liabilities.',
      ].join('\n'),
    },
    points: ['Current maturities under short-term borrowings, with the reason', 'Capital advance under long-term loans and advances, with the reason', 'Proposed dividend only in the notes, with the reason', 'Interest accrued under other current liabilities'],
    watch: 'Name the exact head. “Current liabilities” or “non-current assets” alone is not enough.',
  },
];

export const theoryUnit = twoParts('A74', 4, 'Classification and disclosure', 'Two short answers on the heads and notes of the Balance Sheet', PARTS);
