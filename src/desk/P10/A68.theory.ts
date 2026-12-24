/** A68.d4: theory. Sources and conditions of a buy-back, then the duties afterwards, the bars, or Capital Redemption Reserve. */
import { theoryOf } from './shares.theory';

export const theoryUnit = theoryOf('A68', 4, 'Theory: sources and conditions of a buy-back, and one more topic', 'Four points on section 68, then three on a second question', {
  why: 'It has more cash than it needs, and its board thinks of buying back equity shares.',
  main: {
    ask: 'Explain the sources of a buy-back and the main conditions for it under section 68 of the Companies Act, 2013.',
    title: 'Sources and conditions',
    points: [
      '**Sources.** Free reserves, Securities Premium, or the proceeds of an issue of shares or other securities. Money raised before by issuing the same kind of shares may not be used.',
      '**Authority.** The articles must allow it. The Board alone may decide on up to 10% of paid-up equity capital and free reserves. Above that the members pass a special resolution.',
      '**Limits.** The sum spent is at most 25% of paid-up capital and free reserves. The equity shares bought in a financial year are at most 25% of paid-up equity capital. Afterwards debts may be at most twice paid-up capital and free reserves.',
      '**Other conditions.** The shares are fully paid. The directors declare that the company is solvent and will stay so for a year. The buy-back is completed within a year, and a new offer may come only a year after the last one closed.',
    ],
    guide: ['Three sources, and no earlier issue of the same kind', 'Articles, Board up to 10%, else a special resolution', 'Two limits of 25%, and debts of at most twice the funds', 'Fully paid shares, solvency, and the limits of one year'],
  },
  seconds: [
    {
      ask: 'What does the company have to do, and what may it not do, after a buy-back is complete?',
      title: 'After the buy-back',
      points: [
        '**The shares.** They are extinguished and destroyed within 7 days of completion. They may not be kept for a later sale.',
        '**Records.** The company keeps a register of the shares bought back. It files a return with the Registrar within 30 days, and a listed company files one with SEBI as well.',
        '**New issues.** For 6 months it may not issue more shares of the same kind. Bonus shares and shares due under existing obligations, such as options or conversions, are allowed.',
      ],
      guide: ['Shares destroyed within 7 days', 'Register, and return within 30 days', 'No new shares of the same kind for 6 months, with exceptions'],
    },
    {
      ask: 'When does section 70 bar a company from buying back its shares?',
      title: 'Bars in section 70',
      points: [
        '**Through others.** The company may not buy through a subsidiary, or through an investment company or a group of them.',
        '**Default.** It may not buy after a default on deposits, on redemption of debentures or preference shares, on dividends, or on term loans of banks and financial institutions. The bar ends when three years have passed since the default was made good.',
        '**Breach of other sections.** It may not buy if it has not complied with the law on its annual return, on the declaration and payment of dividends, or on its financial statements.',
      ],
      guide: ['No purchase through a subsidiary or investment company', 'Default, and three years after it is made good', 'Annual return, dividends and financial statements in order'],
    },
    {
      ask: 'When is a transfer to Capital Redemption Reserve needed on a buy-back? What is its purpose, and how may the reserve be used?',
      title: 'Capital Redemption Reserve',
      points: [
        '**When and how much.** Section 69 asks for it when shares are bought out of free reserves or Securities Premium. The sum is the **face value** of the shares so bought, not the price paid.',
        '**Purpose.** Share capital protects the creditors, as it cannot be paid out as dividend. The reserve takes the place of the capital paid back, so the cover stays the same.',
        '**Use.** It may pay up new shares that are given to members as fully paid bonus shares. The transfer is disclosed in the Balance Sheet.',
      ],
      guide: ['Purchase out of free reserves or premium, at face value', 'Keeps the cover of the creditors', 'Fully paid bonus shares only'],
    },
  ],
  watch: [
    'There are two limits of 25%: one on the sum spent, one on the equity shares of a year.',
    'Free reserves include Securities Premium for these limits, but not a revaluation reserve.',
    'Do not mix up the times: 7 days, 30 days, 6 months, one year and three years.',
  ],
});
