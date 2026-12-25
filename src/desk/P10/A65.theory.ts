/** A65.d5: theory. The uses of securities premium, then discount, surrender, or calls in arrears and in advance. */
import { theoryOf } from './shares.theory';

export const theoryUnit = theoryOf('A65', 5, 'Theory: uses of securities premium, and one more topic', 'Four points on section 52, then three on a second question', {
  why: 'It is about to offer shares to the public, and a new director asks you some questions.',
  main: {
    ask: 'What is Securities Premium, and for what may it be used under section 52 of the Companies Act, 2013? Show how the list is shorter for companies of the class in section 52(3).',
    title: 'Securities premium',
    points: [
      '**Nature.** The part of the issue price above face value goes to a separate account. It is treated like paid-up share capital, so any use that is not on the list has to follow the rules for a reduction of capital. It cannot be paid out as dividend.',
      '**Uses open to every company.** It may pay up new shares that are given to members as fully paid bonus shares. It may also be used for a buy-back under section 68.',
      '**Further uses under section 52(2).** It may meet preliminary expenses, and the expenses, commission or discount on an issue of shares or debentures. It may provide for the premium on redemption of preference shares or debentures.',
      '**The shorter list in section 52(3).** It is for prescribed companies whose accounts follow the standards laid down for them. They may use the premium for bonus shares, for the costs of issuing **equity** shares and for a buy-back. Preliminary expenses, costs of debentures and premiums on redemption are left out.',
    ],
    guide: ['Separate account, treated like share capital', 'Fully paid bonus shares, and buy-back', 'Preliminary expenses, costs of issues, premium on redemption', 'Shorter list: bonus shares, costs of equity issues, buy-back'],
  },
  seconds: [
    {
      ask: 'May a company issue shares at a discount? State the exceptions and what follows from a breach.',
      title: 'Issue at a discount',
      points: [
        '**The rule.** Section 53 forbids it. Shares issued at a discount are void.',
        '**Exceptions.** Sweat equity shares may be issued below face value under section 54. So may shares given to creditors when their debt is converted under a statutory resolution plan or a debt restructuring scheme that follows Reserve Bank rules.',
        '**Breach.** The company and each officer in default are liable to a penalty of up to the sum raised or ₹ 5 lakh, whichever is less. The company also refunds the money with interest at 12% a year.',
      ],
      guide: ['Forbidden, and the shares are void', 'Sweat equity, and debt converted under a plan or scheme', 'Penalty, and refund with interest at 12%'],
    },
    {
      ask: 'Distinguish the forfeiture of shares from their surrender. What do the two have in common?',
      title: 'Forfeiture and surrender',
      points: [
        '**Forfeiture.** The company takes the shares away from a holder who has not paid a call. It first sends the notice that its articles ask for.',
        '**Surrender.** A holder who cannot pay gives the shares back of free will. The company is saved the steps of a forfeiture.',
        '**In common.** The articles must give the power. The holder loses the money paid and is no longer a member for these shares. The entries are the same, and the shares may be sold again.',
      ],
      guide: ['Forfeiture: act of the company, after a notice', 'Surrender: act of the holder', 'Power in the articles, same entries, shares may be reissued'],
    },
    {
      ask: 'Distinguish calls in arrears from calls in advance: their meaning, interest under Table F, and place in the Balance Sheet.',
      title: 'Calls in arrears and in advance',
      points: [
        '**Meaning.** Calls in arrears are sums that the company has called and the holder has not paid. Calls in advance are sums that a holder pays before they are called.',
        '**Interest under Table F.** The holder pays up to 10% a year on arrears, and the Board may waive it. The company may pay up to 12% a year on advances, unless the general meeting directs otherwise. An advance earns no dividend.',
        '**Balance Sheet.** Arrears are deducted from called-up capital in the note on Share Capital. An advance is not capital yet. It is shown under Other Current Liabilities.',
      ],
      guide: ['Called but unpaid, against paid but not called', 'Up to 10% on arrears, up to 12% on advances', 'Deducted from called-up capital, against a current liability'],
    },
  ],
  watch: [
    'Name section 52(2) and section 52(3) apart. Many answers give one list for all companies.',
    'Bonus shares paid from the premium must be new and fully paid. A call on partly paid shares may not be met from it.',
    'Give the reason with each point. A bare list of words earns less.',
  ],
});
